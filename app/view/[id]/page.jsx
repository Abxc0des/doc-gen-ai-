import { supabase } from '../../../lib/supabase';
import PrintButton from '../../../components/PrintButton';

export default async function SharedDocPage({ params }) {
  const { id } = params;

  const { data, error } = await supabase
    .from('shared_docs')
    .select('content, created_at')
    .eq('id', id)
    .single();

  if (error || !data) {
    return (
      <main className="view-container">
        <div className="view-not-found">
          <h1>Document not found</h1>
          <p>This shared document may have been removed or the link is invalid.</p>
        </div>
      </main>
    );
  }

  const doc = data.content;
  const createdAt = new Date(data.created_at).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <main className="view-container">
      <div className="view-doc">
        <div className="view-header-bar">
          <h1>{doc.title}</h1>
          <span className="view-date">{createdAt}</span>
        </div>

        <PrintButton />

        <div className="view-summary">{doc.summary}</div>

        {(doc.sections || []).map((section, i) => (
          <div key={i} className="view-section">
            <h2>{section.heading}</h2>
            <p>{section.content}</p>
          </div>
        ))}

        {doc.sources && doc.sources.length > 0 && (
          <div className="view-sources">
            <h2>Sources</h2>
            <ul>
              {doc.sources.map((source, i) => (
                <li key={i}>{source}</li>
              ))}
            </ul>
          </div>
        )}

        <footer className="view-footer">DocGen AI</footer>
      </div>
    </main>
  );
}
