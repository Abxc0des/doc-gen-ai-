export function generatePDF(docContent) {
  if (!window.jspdf) {
    alert('PDF library is still loading. Please try again in a moment.');
    return;
  }

  const { jsPDF } = window.jspdf;
  const pdf = new jsPDF({ unit: 'mm', format: 'a4' });
  const margin = 20;
  const pageWidth = pdf.internal.pageSize.getWidth();
  const maxW = pageWidth - 40;
  let y = 0;
  let pageNum = 1;
  const totalPagesRef = { count: 1 };

  function checkY(needed) {
    if (y + needed > 275) {
      pdf.addPage();
      pageNum++;
      totalPagesRef.count = pageNum;
      y = 28;
      return true;
    }
    return false;
  }

  function addFooter() {
    const dateStr = new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
    pdf.setFontSize(7.5);
    pdf.setTextColor(120, 120, 120);
    pdf.text(`DocGen AI  •  Page ${pageNum} of ${totalPagesRef.count}`, margin, 288);
    pdf.text(dateStr, pageWidth - margin, 288, { align: 'right' });
  }

  function drawPageFooter() {
    addFooter();
  }

  // Header
  pdf.setFillColor(37, 99, 235);
  pdf.rect(0, 0, pageWidth, 20, 'F');
  pdf.setTextColor(255, 255, 255);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(13);
  const titleLine = pdf.splitTextToSize(docContent.title || 'Document', maxW)[0];
  pdf.text(titleLine, margin, 13);

  y = 28;

  // Summary block
  pdf.setFillColor(219, 234, 254);
  const summaryText = docContent.summary || '';
  pdf.setFont('helvetica', 'italic');
  pdf.setFontSize(9.5);
  pdf.setTextColor(30, 41, 59);
  const summaryLines = pdf.splitTextToSize(summaryText, maxW - 8);
  const summaryHeight = summaryLines.length * 4.5 + 8;
  checkY(summaryHeight);
  pdf.rect(margin - 2, y - 4, maxW + 4, summaryHeight, 'F');
  pdf.text(summaryLines, margin + 2, y + 2);
  y += summaryHeight + 6;

  // Sections
  (docContent.sections || []).forEach((section) => {
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(11);
    pdf.setTextColor(37, 99, 235);
    checkY(12);
    const heading = section.heading || 'Section';
    pdf.text(heading, margin, y);
    const headingWidth = pdf.getTextWidth(heading);
    pdf.setDrawColor(37, 99, 235);
    pdf.setLineWidth(0.25);
    pdf.line(margin, y + 1, margin + headingWidth, y + 1);
    y += 7;

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(9.5);
    pdf.setTextColor(30, 41, 59);
    const bodyLines = pdf.splitTextToSize(section.content || '', maxW);
    bodyLines.forEach((line) => {
      checkY(5.5);
      pdf.text(line, margin, y);
      y += 5.5;
    });
    y += 4;
  });

  // Sources
  if (docContent.sources && docContent.sources.length > 0) {
    checkY(14);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(10);
    pdf.setTextColor(37, 99, 235);
    pdf.text('Sources', margin, y);
    y += 6;

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8.5);
    pdf.setTextColor(100, 116, 139);
    docContent.sources.forEach((source) => {
      const lines = pdf.splitTextToSize(`• ${source}`, maxW);
      lines.forEach((line) => {
        checkY(4.5);
        pdf.text(line, margin, y);
        y += 4.5;
      });
    });
  }

  // Footers on all pages
  totalPagesRef.count = pdf.internal.getNumberOfPages();
  for (let i = 1; i <= totalPagesRef.count; i++) {
    pdf.setPage(i);
    pageNum = i;
    drawPageFooter();
  }

  const filename =
    (docContent.title || 'document').replace(/[^a-zA-Z0-9]+/g, '_') + '.pdf';
  pdf.save(filename);
}
