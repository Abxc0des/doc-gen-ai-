'use client';

export default function TopicInput({ topic, onChange, onGenerate, status }) {
  function handleKeyDown(e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      onGenerate();
    }
  }

  return (
    <div className="form-group">
      <label htmlFor="topic">Research topic</label>
      <input
        id="topic"
        type="text"
        className="topic-input"
        value={topic}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="e.g. The future of quantum computing in 2025"
        disabled={status === 'loading'}
      />
    </div>
  );
}
