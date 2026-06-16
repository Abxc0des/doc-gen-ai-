import { GoogleGenerativeAI } from '@google/generative-ai';

const MODELS = [
  'gemini-2.5-flash',
  'gemini-2.5-flash-lite',
  'gemini-2.5-pro',
];

const MAX_RETRIES = 3;
const BASE_DELAY_MS = 2000;

function stripMarkdownFences(text) {
  return text
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```\s*$/, '')
    .trim();
}

function parseDocJson(rawText, topic) {
  const cleaned = stripMarkdownFences(rawText);

  try {
    return JSON.parse(cleaned);
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (match) {
      try {
        return JSON.parse(match[0]);
      } catch {
        // fall through to fallback
      }
    }
  }

  return {
    title: topic,
    summary: 'Compiled from web.',
    sections: [{ heading: 'Findings', content: rawText.slice(0, 800) }],
    sources: [],
  };
}

function extractCitations(groundingChunks) {
  if (!groundingChunks || !Array.isArray(groundingChunks)) return [];

  return groundingChunks
    .map((chunk) => {
      const title = chunk?.web?.title;
      const uri = chunk?.web?.uri;
      if (title && uri) return `${title} — ${uri}`;
      if (uri) return uri;
      if (title) return title;
      return null;
    })
    .filter(Boolean);
}

function buildSystemInstruction(sectionCount) {
  return `You are a professional document compiler. Search the web for accurate, current information on the topic given. Return ONLY a valid JSON object — no markdown fences, no preamble, no inline citation numbers like [1] or [2]. Use this exact schema:
{
  "title": "Full document title",
  "summary": "2–3 sentence executive summary",
  "sections": [
    { "heading": "Section title", "content": "paragraph" }
  ],
  "sources": ["Source name or URL"]
}
Include exactly ${sectionCount} sections. Each section content should be 3–5 sentences, factual, and cite no inline numbers.`;
}

function isRetryableError(error) {
  const msg = (error?.message || '').toLowerCase();
  return (
    msg.includes('503') ||
    msg.includes('429') ||
    msg.includes('500') ||
    msg.includes('502') ||
    msg.includes('504') ||
    msg.includes('unavailable') ||
    msg.includes('high demand') ||
    msg.includes('overloaded') ||
    msg.includes('resource exhausted') ||
    msg.includes('rate limit')
  );
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function generateWithFallback(genAI, topic, sectionCount) {
  const systemInstruction = buildSystemInstruction(sectionCount);
  let lastError;

  for (const modelName of MODELS) {
    const model = genAI.getGenerativeModel({
      model: modelName,
      tools: [{ googleSearch: {} }],
      systemInstruction,
    });

    for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
      try {
        return await model.generateContent(topic);
      } catch (error) {
        lastError = error;

        if (isRetryableError(error) && attempt < MAX_RETRIES - 1) {
          await sleep(BASE_DELAY_MS * Math.pow(2, attempt));
          continue;
        }

        break;
      }
    }
  }

  throw lastError;
}

export async function POST(request) {
  try {
    const body = await request.json();
    const topic = typeof body.topic === 'string' ? body.topic.trim() : '';
    const sectionCount =
      body.sectionCount !== undefined ? Number(body.sectionCount) : 4;

    if (!topic) {
      return Response.json({ error: 'Topic is required' }, { status: 400 });
    }

    if (!Number.isInteger(sectionCount) || sectionCount < 2 || sectionCount > 8) {
      return Response.json(
        { error: 'sectionCount must be an integer between 2 and 8' },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return Response.json({ error: 'GEMINI_API_KEY is not configured' }, { status: 500 });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const result = await generateWithFallback(genAI, topic, sectionCount);
    const response = result.response;

    const rawText =
      response.candidates?.[0]?.content?.parts?.[0]?.text ?? '';

    const groundingChunks =
      response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];

    const citations = extractCitations(groundingChunks);
    const doc = parseDocJson(rawText, topic);

    const mergedSources = [
      ...new Set([...(doc.sources || []), ...citations]),
    ];
    doc.sources = mergedSources;

    if (Array.isArray(doc.sections)) {
      doc.sections = doc.sections.map((section) => ({
        ...section,
        content: (section.content || '')
          .replace(/\[\d+\]/g, '')
          .trim(),
      }));
    }

    return Response.json(doc);
  } catch (error) {
    const message = isRetryableError(error)
      ? 'Gemini is temporarily overloaded. Please wait a moment and try again.'
      : error.message || 'Internal server error';

    return Response.json({ error: message }, { status: 500 });
  }
}

export async function GET() {
  return Response.json({ error: 'Method not allowed' }, { status: 405 });
}

export async function PUT() {
  return Response.json({ error: 'Method not allowed' }, { status: 405 });
}

export async function DELETE() {
  return Response.json({ error: 'Method not allowed' }, { status: 405 });
}
