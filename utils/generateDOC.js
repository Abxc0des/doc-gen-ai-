export function generateDOC(docContent) {
  const dateStr = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const sectionsHtml = (docContent.sections || [])
    .map(
      (section) =>
        `<h2>${escapeHtml(section.heading || '')}</h2><p>${escapeHtml(section.content || '')}</p>`
    )
    .join('\n');

  const sourcesHtml =
    docContent.sources && docContent.sources.length > 0
      ? `<h2>Sources</h2><ul>${docContent.sources.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}</ul>`
      : '';

  const html = `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office"
      xmlns:w="urn:schemas-microsoft-com:office:word"
      xmlns="http://www.w3.org/TR/REC-html40">
<head>
<meta charset="utf-8">
<title>${escapeHtml(docContent.title || 'Document')}</title>
<!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View></w:WordDocument></xml><![endif]-->
<style>
  @page { margin: 2.5cm; }
  body { font-family: Calibri, sans-serif; font-size: 10.5pt; color: #1e293b; }
  h1 { color: #2563eb; font-size: 22pt; border-bottom: 2px solid #2563eb; padding-bottom: 8px; }
  .summary { background: #dbeafe; padding: 16px; font-style: italic; margin: 16px 0; }
  h2 { color: #2563eb; font-size: 14pt; margin-top: 20px; }
  p { line-height: 1.6; }
  ul { color: #64748b; font-size: 9.5pt; }
  .footer { color: #94a3b8; font-size: 9pt; margin-top: 32px; border-top: 1px solid #e2e8f0; padding-top: 12px; }
</style>
</head>
<body>
<h1>${escapeHtml(docContent.title || 'Document')}</h1>
<div class="summary">${escapeHtml(docContent.summary || '')}</div>
${sectionsHtml}
${sourcesHtml}
<div class="footer">DocGen AI &bull; ${escapeHtml(dateStr)}</div>
</body>
</html>`;

  const blob = new Blob(['\ufeff', html], { type: 'application/msword' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download =
    (docContent.title || 'document').replace(/[^a-zA-Z0-9]+/g, '_') + '.doc';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
