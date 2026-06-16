'use client';

const STEPS = [
  { icon: '⌕', label: 'Searching the web' },
  { icon: '⊘', label: 'Filtering sources' },
  { icon: '≡', label: 'Structuring content' },
  { icon: '▣', label: 'Building document' },
];

export default function ProgressTracker({ step }) {
  return (
    <div className="progress-tracker">
      {STEPS.map((s, i) => {
        let state = 'pending';
        if (i < step) state = 'complete';
        else if (i === step) state = 'active';

        return (
          <div key={i} className={`progress-step ${state}`}>
            <span className="progress-icon">
              {state === 'complete' ? '✓' : s.icon}
            </span>
            <span className="progress-label">{s.label}</span>
          </div>
        );
      })}
    </div>
  );
}
