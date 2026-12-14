/**
 * Lightweight, zero-dependency valid PDF 1.4 document generator.
 * Produces a clean multi-page text report downloadable directly as a .pdf file.
 */

function escapePdfText(text: string): string {
  return text
    .replace(/[^\x20-\x7E]/g, '?')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function wrapLine(text: string, maxChars = 88): string[] {
  if (text.length <= maxChars) return [text];
  const words = text.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    if ((current + ' ' + word).trim().length <= maxChars) {
      current = (current + ' ' + word).trim();
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export interface PdfSection {
  heading: string;
  lines: string[];
}

export function generateProgressReportPdf(
  title: string,
  subtitle: string,
  sections: PdfSection[],
  filename: string
): void {
  const pageLines: { text: string; isHeading?: boolean; isTitle?: boolean }[] = [];
  pageLines.push({ text: title, isTitle: true });
  pageLines.push({ text: subtitle });
  pageLines.push({ text: '----------------------------------------------------------------------------------------' });

  for (const section of sections) {
    pageLines.push({ text: '' });
    pageLines.push({ text: section.heading.toUpperCase(), isHeading: true });
    for (const rawLine of section.lines) {
      const wrapped = wrapLine(rawLine, 88);
      for (const line of wrapped) {
        pageLines.push({ text: line });
      }
    }
  }

  // Split into pages of ~44 lines each
  const linesPerPage = 44;
  const pages: typeof pageLines[] = [];
  for (let i = 0; i < pageLines.length; i += linesPerPage) {
    pages.push(pageLines.slice(i, i + linesPerPage));
  }
  if (pages.length === 0) pages.push([{ text: title, isTitle: true }]);

  // Build PDF objects
  const objects: string[] = [];
  // 1: Catalog, 2: Pages, 3: Font Helvetica, 4: Font Helvetica-Bold
  const pageObjNums: number[] = [];
  let nextObjNum = 5;

  const pageEntries: { pageObj: number; contentObj: number; stream: string }[] = [];

  for (const page of pages) {
    const contentObj = nextObjNum++;
    const pageObj = nextObjNum++;
    pageObjNums.push(pageObj);

    const streamLines: string[] = ['BT'];
    let y = 760;

    for (const item of page) {
      const font = item.isTitle || item.isHeading ? '/F2' : '/F1';
      const size = item.isTitle ? 16 : item.isHeading ? 11 : 10;
      streamLines.push(`${font} ${size} Tf`);
      streamLines.push(`1 0 0 1 48 ${y} Tm`);
      streamLines.push(`(${escapePdfText(item.text)}) Tj`);
      y -= item.isTitle ? 22 : item.isHeading ? 16 : 14;
    }

    streamLines.push('ET');
    const stream = streamLines.join('\n');
    pageEntries.push({ pageObj, contentObj, stream });
  }

  objects.push('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
  objects.push(
    `2 0 obj\n<< /Type /Pages /Kids [${pageObjNums.map((n) => `${n} 0 R`).join(' ')}] /Count ${pageObjNums.length} >>\nendobj\n`
  );
  objects.push('3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n');
  objects.push('4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n');

  for (const entry of pageEntries) {
    objects.push(
      `${entry.contentObj} 0 obj\n<< /Length ${entry.stream.length} >>\nstream\n${entry.stream}\nendstream\nendobj\n`
    );
    objects.push(
      `${entry.pageObj} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${entry.contentObj} 0 R >>\nendobj\n`
    );
  }

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  const blob = new Blob([pdf], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
