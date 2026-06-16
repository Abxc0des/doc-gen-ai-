'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import TopicInput from '../components/TopicInput';
import SectionCountSelector from '../components/SectionCountSelector';
import ProgressTracker from '../components/ProgressTracker';
import DocumentPreview from '../components/DocumentPreview';
import DownloadButtons from '../components/DownloadButtons';
import ShareButton from '../components/ShareButton';

export default function HomePage() {
  const [topic, setTopic] = useState('');
  const [sectionCount, setSectionCount] = useState(4);
  const [status, setStatus] = useState('idle');
  const [step, setStep] = useState(0);
  const [docContent, setDocContent] = useState(null);
  const [error, setError] = useState('');
  const [shareUrl, setShareUrl] = useState(null);
  const [sharing, setSharing] = useState(false);
  const [jsPDFLoaded, setJsPDFLoaded] = useState(false);
  const timersRef = useRef([]);

  useEffect(() => {
    const script = document.createElement('script');
    script.src =
      'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
    script.onload = () => setJsPDFLoaded(true);
    document.head.appendChild(script);
    return () => {
      document.head.removeChild(script);
    };
  }, []);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  }, []);

  async function handleGenerate() {
    if (!topic.trim() || status === 'loading') return;

    clearTimers();
    setStatus('loading');
    setStep(0);
    setDocContent(null);
    setError('');
    setShareUrl(null);

    const delays = [0, 1500, 4000, 7000];
    delays.forEach((delay, i) => {
      const id = setTimeout(() => setStep(i), delay);
      timersRef.current.push(id);
    });

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: topic.trim(), sectionCount }),
      });

      clearTimers();

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Generation failed');
      }

      setDocContent(data);
      setStatus('done');
    } catch (err) {
      clearTimers();
      setError(err.message);
      setStatus('error');
    }
  }

  async function handleShare() {
    if (!docContent) return;

    setSharing(true);
    try {
      const res = await fetch('/api/share', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ doc: docContent }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Share failed');
      }

      setShareUrl(`${window.location.origin}/view/${data.id}`);
    } catch (err) {
      alert(err.message);
    } finally {
      setSharing(false);
    }
  }

  const canGenerate = topic.trim().length > 0 && status !== 'loading';

  return (
    <main className="main-container">
      <header className="app-header">
        <h1>DocGen AI</h1>
        <p className="app-subtitle">
          Generate research documents powered by Gemini with web grounding
        </p>
      </header>

      <div className="card">
        <TopicInput
          topic={topic}
          onChange={setTopic}
          onGenerate={handleGenerate}
          status={status}
        />

        <SectionCountSelector
          sectionCount={sectionCount}
          onChange={setSectionCount}
          disabled={status === 'loading'}
        />

        <button
          type="button"
          className="btn btn-primary btn-generate"
          onClick={handleGenerate}
          disabled={!canGenerate}
        >
          {status === 'loading' ? 'Generating…' : 'Generate Document'}
        </button>

        {status === 'loading' && <ProgressTracker step={step} />}

        {status === 'error' && (
          <div className="error-card">{error}</div>
        )}

        {status === 'done' && docContent && (
          <>
            <DocumentPreview docContent={docContent} />
            <div className="action-row">
              <DownloadButtons
                docContent={docContent}
                jsPDFLoaded={jsPDFLoaded}
              />
              <ShareButton
                docContent={docContent}
                shareUrl={shareUrl}
                sharing={sharing}
                onShare={handleShare}
              />
            </div>
          </>
        )}
      </div>

      <footer className="app-footer">
        <span>DocGen AI</span>
      </footer>
    </main>
  );
}
