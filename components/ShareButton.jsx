'use client';

import { useState } from 'react';

export default function ShareButton({ docContent, shareUrl, sharing, onShare }) {
  const [copied, setCopied] = useState(false);

  if (!docContent) return null;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      alert('Failed to copy link');
    }
  }

  if (shareUrl) {
    return (
      <div className="share-result">
        <input
          type="text"
          className="share-url-input"
          value={shareUrl}
          readOnly
        />
        <button type="button" className="btn btn-outline" onClick={handleCopy}>
          {copied ? 'Copied ✓' : 'Copy'}
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      className="btn btn-outline"
      onClick={onShare}
      disabled={sharing}
    >
      {sharing ? 'Copying link...' : 'Share'}
    </button>
  );
}
