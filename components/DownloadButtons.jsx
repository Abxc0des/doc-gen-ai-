'use client';

import { generatePDF } from '../utils/generatePDF';
import { generateDOC } from '../utils/generateDOC';

export default function DownloadButtons({ docContent, jsPDFLoaded }) {
  function handlePDF() {
    if (!jsPDFLoaded) {
      alert('PDF library is still loading. Please try again in a moment.');
      return;
    }
    generatePDF(docContent);
  }

  function handleWord() {
    generateDOC(docContent);
  }

  return (
    <div className="download-buttons">
      <button type="button" className="btn btn-primary" onClick={handlePDF}>
        Download PDF
      </button>
      <button type="button" className="btn btn-secondary" onClick={handleWord}>
        Download Word
      </button>
    </div>
  );
}
