import { supabase } from '../../../lib/supabase';

function isValidDoc(doc) {
  if (!doc || typeof doc !== 'object') return false;
  if (typeof doc.title !== 'string' || !doc.title.trim()) return false;
  if (typeof doc.summary !== 'string') return false;
  if (!Array.isArray(doc.sections)) return false;
  if (!Array.isArray(doc.sources)) return false;
  return true;
}

export async function POST(request) {
  try {
    const body = await request.json();
    const doc = body.doc;

    if (!isValidDoc(doc)) {
      return Response.json(
        { error: 'Invalid document: requires title, summary, sections, and sources' },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from('shared_docs')
      .insert({ content: doc })
      .select('id')
      .single();

    if (error) {
      throw error;
    }

    return Response.json({ id: data.id });
  } catch (error) {
    return Response.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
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
