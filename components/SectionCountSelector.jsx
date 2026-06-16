'use client';

const OPTIONS = [2, 3, 4, 5, 6, 7, 8];

function getDescriptor(count) {
  if (count <= 3) return 'Quick brief';
  if (count <= 5) return 'Standard report';
  return 'Deep research';
}

export default function SectionCountSelector({
  sectionCount,
  onChange,
  disabled,
}) {
  return (
    <div className="form-group">
      <label>Document depth</label>
      <div className="section-count-row">
        {OPTIONS.map((n) => (
          <button
            key={n}
            type="button"
            className={`section-count-btn${sectionCount === n ? ' selected' : ''}`}
            onClick={() => onChange(n)}
            disabled={disabled}
          >
            {n}
          </button>
        ))}
      </div>
      <p className="section-count-desc">{getDescriptor(sectionCount)}</p>
    </div>
  );
}
