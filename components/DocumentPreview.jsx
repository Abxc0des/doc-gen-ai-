'use client';

export default function DocumentPreview({ docContent }) {
  if (!docContent) return null;

  return (
    <div className="document-preview">
      <h2 className="doc-title">{docContent.title}</h2>
      <div className="doc-summary">{docContent.summary}</div>
      {(docContent.sections || []).map((section, i) => (
        <div key={i} className="doc-section">
          <h3 className="doc-heading">{section.heading}</h3>
          <p className="doc-body">{section.content}</p>
        </div>
      ))}
      {docContent.sources && docContent.sources.length > 0 && (
        <div className="doc-sources">
          <h3 className="doc-heading">Sources</h3>
          <ul>
            {docContent.sources.map((source, i) => (
              <li key={i}>{source}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
