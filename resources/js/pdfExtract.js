/**
 * Client-side PDF text extraction (Vite-bundled pdf.js — CSP script-src 'self').
 */

export const MATERI_MIN = 50;
export const MATERI_MAX = 10000;
export const PDF_MAX_BYTES = 5 * 1024 * 1024;
/** Below this after extract → likely scan/image-only PDF */
export const PDF_MIN_USEFUL_CHARS = 40;

/**
 * @param {ArrayBuffer} data
 * @returns {Promise<string>}
 */
export async function extractTextFromPdfData(data) {
    const pdfjs = await import('pdfjs-dist');
    const workerUrl = (
        await import('pdfjs-dist/build/pdf.worker.min.mjs?url')
    ).default;

    pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

    const loadingTask = pdfjs.getDocument({
        data: new Uint8Array(data),
        useSystemFonts: true,
        isEvalSupported: false,
        disableFontFace: true,
    });

    const pdf = await loadingTask.promise;
    const parts = [];

    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
        const page = await pdf.getPage(pageNum);
        const content = await page.getTextContent();
        const pageText = content.items
            .map((item) => ('str' in item ? item.str : ''))
            .join(' ')
            .replace(/\s+/g, ' ')
            .trim();
        if (pageText) {
            parts.push(pageText);
        }
    }

    return parts.join('\n\n').trim();
}

/**
 * @param {File} file
 * @returns {Promise<{ text: string, truncated: boolean, originalLength: number }>}
 */
export async function extractMateriFromPdfFile(file) {
    if (!file) {
        throw new Error('File PDF tidak ditemukan.');
    }

    const isPdf =
        file.type === 'application/pdf' ||
        file.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
        throw new Error('Hanya file PDF yang didukung.');
    }

    if (file.size > PDF_MAX_BYTES) {
        throw new Error('Ukuran PDF maksimal 5 MB. Kompres atau potong file dulu.');
    }

    const buffer = await file.arrayBuffer();
    let text = await extractTextFromPdfData(buffer);

    if (!text || text.length < PDF_MIN_USEFUL_CHARS) {
        throw new Error(
            'Teks dari PDF hampir kosong. PDF kemungkinan scan/gambar — salin teks manual atau gunakan PDF berteks (bukan foto).'
        );
    }

    const originalLength = text.length;
    let truncated = false;
    if (text.length > MATERI_MAX) {
        text = text.slice(0, MATERI_MAX);
        truncated = true;
    }

    return { text, truncated, originalLength };
}
