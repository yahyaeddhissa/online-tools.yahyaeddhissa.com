import { PDFDocument } from "pdf-lib";

export class EncryptedPdfError extends Error {
    constructor() {
        super("Password-protected PDFs aren’t supported yet");
    }
}

export interface PdfPreview {
    pages: number;
    /** JPEG data URL of the first page. */
    thumbnail: string;
}

let pdfjsPromise: Promise<typeof import("pdfjs-dist")> | null = null;

/** Loads pdf.js lazily so it never runs during SSR and stays out of the initial bundle. */
function loadPdfjs() {
    pdfjsPromise ??= (async () => {
        const [pdfjs, worker] = await Promise.all([
            import("pdfjs-dist"),
            import("pdfjs-dist/build/pdf.worker.min.mjs?url"),
        ]);
        pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
        return pdfjs;
    })();
    return pdfjsPromise;
}

export async function inspectPdf(file: File, thumbnailWidth = 240): Promise<PdfPreview> {
    const pdfjs = await loadPdfjs();
    const task = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) });
    try {
        const doc = await task.promise;
        const page = await doc.getPage(1);
        const base = page.getViewport({ scale: 1 });
        const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
        const viewport = page.getViewport({ scale: (thumbnailWidth * pixelRatio) / base.width });
        const canvas = document.createElement("canvas");
        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);
        await page.render({ canvas, viewport }).promise;
        return { pages: doc.numPages, thumbnail: canvas.toDataURL("image/jpeg", 0.82) };
    } catch (error) {
        if (error instanceof Error && error.name === "PasswordException") throw new EncryptedPdfError();
        throw new Error("This doesn’t look like a valid PDF");
    } finally {
        await task.destroy();
    }
}

export async function mergePdfs(
    files: Blob[],
    onProgress?: (fraction: number) => void,
): Promise<{ bytes: Uint8Array; pages: number }> {
    const output = await PDFDocument.create();
    for (const [index, file] of files.entries()) {
        const source = await PDFDocument.load(await file.arrayBuffer(), { updateMetadata: false });
        const copied = await output.copyPages(source, source.getPageIndices());
        for (const page of copied) output.addPage(page);
        onProgress?.((index + 1) / files.length);
        // Yield so the progress bar can paint between large files.
        await new Promise((resolve) => setTimeout(resolve));
    }
    output.setProducer("PDFTools");
    output.setCreator("PDFTools");
    return { bytes: await output.save(), pages: output.getPageCount() };
}

/** Turns user input into a safe download name that always ends in .pdf. */
export function toPdfFilename(input: string, fallback = "merged") {
    const base = input
        .trim()
        .replace(/\.pdf$/i, "")
        .replace(/[\\/:*?"<>|\u0000-\u001f]/g, "")
        .trim();
    return `${base || fallback}.pdf`;
}
