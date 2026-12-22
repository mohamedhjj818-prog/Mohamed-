import { jsPDF } from 'jspdf';
import { toJpeg } from 'html-to-image';

export interface PdfExportResult {
  blobUrl: string;
  filename: string;
  sizeMb: string;
  pageCount: number;
}

export interface PdfExportOptions {
  /** Number of pages to capture */
  pageCount: number;
  /** File name ending in .pdf */
  filename: string;
  /** Function that renders page `index` into the capture container and returns its DOM element */
  mountAndGetNode: (index: number) => Promise<HTMLElement | null>;
  /** Called before each page capture with (currentPage1Based, totalPages) */
  onProgress?: (current: number, total: number) => void;
  /** Cancel flag checked between pages */
  isCancelled?: () => boolean;
}

async function waitForImages(container: HTMLElement): Promise<void> {
  const imgs = Array.from(container.querySelectorAll('img'));
  await Promise.all(
    imgs.map((img) => {
      if (img.complete && img.naturalWidth > 0) return Promise.resolve();
      return new Promise<void>((resolve) => {
        const done = () => resolve();
        img.addEventListener('load', done, { once: true });
        img.addEventListener('error', done, { once: true });
        // Safety timeout so broken/slow assets never stall PDF generation
        window.setTimeout(done, 4000);
      });
    })
  );
}

async function nextPaint(): Promise<void> {
  await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
}

async function capturePageJpeg(el: HTMLElement, useSkipFonts: boolean): Promise<{ dataUrl: string; usedSkipFonts: boolean }> {
  const common = {
    width: 794,
    height: 1123,
    pixelRatio: 1.5,
    quality: 0.86,
    backgroundColor: '#ffffff',
    cacheBust: false,
    skipFonts: useSkipFonts,
    // Keep print look clean: hide any `.no-print` elements if present
    filter: (node: Node) => {
      if (node instanceof HTMLElement && node.classList.contains('no-print')) {
        return false;
      }
      return true;
    },
  };

  try {
    const dataUrl = await toJpeg(el, common);
    return { dataUrl, usedSkipFonts: useSkipFonts };
  } catch {
    // Fallback if cross-origin stylesheet font rules block embedding in sandboxed iframes
    if (!useSkipFonts) {
      const dataUrl = await toJpeg(el, { ...common, skipFonts: true });
      return { dataUrl, usedSkipFonts: true };
    }
    throw new Error('تعذر تصوير الصفحة لإنشاء PDF.');
  }
}

export async function generateBookPdf({
  pageCount,
  filename,
  mountAndGetNode,
  onProgress,
  isCancelled,
}: PdfExportOptions): Promise<PdfExportResult | null> {
  if (typeof document !== 'undefined' && 'fonts' in document) {
    try {
      await document.fonts.ready;
    } catch {
      // ignore font ready failures
    }
  }

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  let skipFontsFallback = false;

  for (let i = 0; i < pageCount; i++) {
    if (isCancelled?.()) return null;

    onProgress?.(i + 1, pageCount);

    const node = await mountAndGetNode(i);
    if (!node) continue;

    await waitForImages(node);
    await nextPaint();

    if (isCancelled?.()) return null;

    const { dataUrl, usedSkipFonts } = await capturePageJpeg(node, skipFontsFallback);
    if (usedSkipFonts) skipFontsFallback = true;

    if (i > 0) pdf.addPage('a4', 'portrait');
    pdf.addImage(dataUrl, 'JPEG', 0, 0, 210, 297, undefined, 'FAST');
  }

  if (isCancelled?.()) return null;

  const blob = pdf.output('blob');
  const blobUrl = URL.createObjectURL(blob);
  const sizeMb = (blob.size / (1024 * 1024)).toFixed(1);

  // Trigger automatic file download
  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  return {
    blobUrl,
    filename,
    sizeMb,
    pageCount,
  };
}
