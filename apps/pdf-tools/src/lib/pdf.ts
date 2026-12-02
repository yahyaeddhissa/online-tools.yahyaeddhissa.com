import {
    EncryptedPDFError,
    PDFDocument,
    StandardFonts,
    degrees,
    rgb,
    type PDFFont,
    type PDFPage,
} from "pdf-lib";
import { zipSync } from "fflate";

/* ------------------------------------------------------------------ */
/* Errors & small helpers                                              */
/* ------------------------------------------------------------------ */

export class EncryptedPdfError extends Error {
    constructor() {
        super("Password-protected PDFs aren’t supported yet");
    }
}

/** Turns user input into a safe download name that always ends in .pdf. */
export function toPdfFilename(input: string, fallback = "document") {
    return `${sanitizeBaseName(input, fallback)}.pdf`;
}

export function sanitizeBaseName(input: string, fallback = "document") {
    const base = input
        .trim()
        .replace(/\.[a-z0-9]{1,5}$/i, "")
        .replace(/[\\/:*?"<>|\u0000-\u001f]/g, "")
        .trim();
    return base || fallback;
}

export function pdfBlob(bytes: Uint8Array) {
    return new Blob([bytes as BlobPart], { type: "application/pdf" });
}

export function zipBlob(entries: Record<string, Uint8Array>) {
    // Already-compressed payloads (PDF/PNG/JPEG) gain little from deflate.
    return new Blob([zipSync(entries, { level: 0 }) as BlobPart], { type: "application/zip" });
}

export const yieldToUi = () => new Promise<void>((resolve) => setTimeout(resolve));

/* ------------------------------------------------------------------ */
/* Page ranges                                                         */
/* ------------------------------------------------------------------ */

/**
 * Parses "1-3, 5, 8-" into groups of zero-based page indices (one group per
 * comma-separated part). Open ends ("8-", "-3") extend to the document edge.
 */
export function parseRangeGroups(input: string, total: number): number[][] {
    const parts = input
        .split(/[,;]+/)
        .map((p) => p.replace(/\s+/g, ""))
        .filter(Boolean);
    if (parts.length === 0) throw new Error("Enter at least one page or range, like 1-3, 5");
    return parts.map((part) => {
        const match = /^(\d*)(?:[-–](\d*))?$/.exec(part);
        if (!match || (match[1] === "" && !match[2]))
            throw new Error(`“${part}” isn’t a valid page or range`);
        const isRange = part.includes("-") || part.includes("–");
        const start = match[1] ? Number(match[1]) : 1;
        const end = isRange ? (match[2] ? Number(match[2]) : total) : start;
        if (start < 1 || end < 1) throw new Error("Page numbers start at 1");
        if (start > total || end > total) throw new Error(`This document has only ${total} pages`);
        if (start > end) throw new Error(`“${part}” goes backwards. Use ${end}-${start}`);
        return Array.from({ length: end - start + 1 }, (_, i) => start - 1 + i);
    });
}

/** Flattened, de-duplicated page indices in ascending order. */
export function parsePageSet(input: string, total: number): number[] {
    const set = new Set(parseRangeGroups(input, total).flat());
    return [...set].sort((a, b) => a - b);
}

/** Like parsePageSet, but an empty input means "all pages". */
export function parseOptionalPageSet(input: string, total: number): number[] {
    return input.trim() ? parsePageSet(input, total) : Array.from({ length: total }, (_, i) => i);
}

/** Friendly summary: "1–3, 5" for a sorted index list. */
export function describePages(indices: number[]) {
    const out: string[] = [];
    for (let i = 0; i < indices.length; i++) {
        const start = indices[i]!;
        let end = start;
        while (indices[i + 1] === end + 1) end = indices[++i]!;
        out.push(start === end ? `${start + 1}` : `${start + 1}–${end + 1}`);
    }
    return out.join(", ");
}

/* ------------------------------------------------------------------ */
/* pdf-lib operations                                                  */
/* ------------------------------------------------------------------ */

export async function loadPdfDocument(file: Blob) {
    try {
        return await PDFDocument.load(await file.arrayBuffer(), { updateMetadata: false });
    } catch (error) {
        if (error instanceof EncryptedPDFError) throw new EncryptedPdfError();
        throw new Error("This doesn’t look like a valid PDF");
    }
}

function stamp(doc: PDFDocument) {
    doc.setProducer("PDFTools");
    doc.setCreator("PDFTools");
}

export async function mergePdfs(
    files: Blob[],
    onProgress?: (fraction: number) => void,
): Promise<{ bytes: Uint8Array; pages: number }> {
    const output = await PDFDocument.create();
    for (const [index, file] of files.entries()) {
        const source = await loadPdfDocument(file);
        const copied = await output.copyPages(source, source.getPageIndices());
        for (const page of copied) output.addPage(page);
        onProgress?.((index + 1) / files.length);
        await yieldToUi();
    }
    stamp(output);
    return { bytes: await output.save(), pages: output.getPageCount() };
}

/** Builds a new document from the given source page indices (in order). */
export async function extractPages(file: Blob, indices: number[]) {
    const source = await loadPdfDocument(file);
    const output = await PDFDocument.create();
    for (const page of await output.copyPages(source, indices)) output.addPage(page);
    stamp(output);
    return output.save();
}

export async function removePages(file: Blob, indices: number[]) {
    const source = await loadPdfDocument(file);
    const drop = new Set(indices);
    const keep = source.getPageIndices().filter((i) => !drop.has(i));
    if (keep.length === 0) throw new Error("You can’t remove every page");
    return extractPages(file, keep);
}

export async function splitPdf(
    file: Blob,
    groups: number[][],
    onProgress?: (fraction: number) => void,
) {
    const source = await loadPdfDocument(file);
    const parts: Uint8Array[] = [];
    for (const [i, group] of groups.entries()) {
        const output = await PDFDocument.create();
        for (const page of await output.copyPages(source, group)) output.addPage(page);
        stamp(output);
        parts.push(await output.save());
        onProgress?.((i + 1) / groups.length);
        await yieldToUi();
    }
    return parts;
}

export interface PageEdit {
    /** Zero-based index in the source document. */
    index: number;
    /** Extra clockwise rotation in degrees (multiple of 90). */
    rotation: number;
}

const normalizeAngle = (angle: number) => ((angle % 360) + 360) % 360;

export async function organizePdf(file: Blob, pages: PageEdit[]) {
    if (pages.length === 0) throw new Error("Keep at least one page");
    const source = await loadPdfDocument(file);
    const output = await PDFDocument.create();
    const copied = await output.copyPages(
        source,
        pages.map((p) => p.index),
    );
    copied.forEach((page, i) => {
        const extra = pages[i]!.rotation;
        if (extra) page.setRotation(degrees(normalizeAngle(page.getRotation().angle + extra)));
        output.addPage(page);
    });
    stamp(output);
    return output.save();
}

export async function rotatePdf(file: Blob, indices: number[], delta: number) {
    const doc = await loadPdfDocument(file);
    const pages = doc.getPages();
    for (const i of indices) {
        const page = pages[i]!;
        page.setRotation(degrees(normalizeAngle(page.getRotation().angle + delta)));
    }
    stamp(doc);
    return doc.save();
}

/* ---- visible-space text drawing (handles pages with /Rotate) ------- */

function visibleGeometry(page: PDFPage) {
    const { width, height } = page.getSize();
    const rotation = normalizeAngle(page.getRotation().angle);
    const swapped = rotation === 90 || rotation === 270;
    return {
        mw: width,
        mh: height,
        vw: swapped ? height : width,
        vh: swapped ? width : height,
        rotation,
    };
}

function drawVisibleText(
    page: PDFPage,
    text: string,
    o: {
        font: PDFFont;
        size: number;
        color: ReturnType<typeof rgb>;
        opacity: number;
        x: number;
        y: number;
        angle?: number;
    },
) {
    const { mw, mh, rotation } = visibleGeometry(page);
    const box = page.getMediaBox();
    let x = o.x;
    let y = o.y;
    if (rotation === 90) [x, y] = [mw - o.y, o.x];
    else if (rotation === 180) [x, y] = [mw - o.x, mh - o.y];
    else if (rotation === 270) [x, y] = [o.y, mh - o.x];
    page.drawText(text, {
        x: box.x + x,
        y: box.y + y,
        size: o.size,
        font: o.font,
        color: o.color,
        opacity: o.opacity,
        rotate: degrees((o.angle ?? 0) + rotation),
    });
}

export function hexToRgb(hex: string) {
    const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
    const v = m ? parseInt(m[1]!, 16) : 0;
    return rgb(((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255);
}

async function embedLatinFont(doc: PDFDocument, text: string, size: number) {
    const font = await doc.embedFont(StandardFonts.Helvetica);
    try {
        font.widthOfTextAtSize(text, size);
    } catch {
        throw new Error("Only Latin characters (A–Z, accents, digits, punctuation) are supported");
    }
    return font;
}

export type PagePosition =
    "top-left" | "top-center" | "top-right" | "bottom-left" | "bottom-center" | "bottom-right";

export interface PageNumberOptions {
    position: PagePosition;
    /** Tokens: {n} current number, {total} last number. */
    format: string;
    startAt: number;
    fontSize: number;
    margin: number;
    color: string;
    /** Zero-based indices that receive a number. */
    pages: number[];
}

export function formatPageLabel(format: string, n: number, total: number) {
    return format.replaceAll("{n}", String(n)).replaceAll("{total}", String(total));
}

export async function addPageNumbers(file: Blob, o: PageNumberOptions) {
    const doc = await loadPdfDocument(file);
    const font = await embedLatinFont(doc, formatPageLabel(o.format, 0, 0), o.fontSize);
    const color = hexToRgb(o.color);
    const pages = doc.getPages();
    const targets = new Set(o.pages);
    const last = o.startAt + targets.size - 1;
    let counter = o.startAt;
    pages.forEach((page, i) => {
        if (!targets.has(i)) return;
        const label = formatPageLabel(o.format, counter++, last);
        const { vw, vh } = visibleGeometry(page);
        const width = font.widthOfTextAtSize(label, o.fontSize);
        const x = o.position.endsWith("left")
            ? o.margin
            : o.position.endsWith("right")
                ? vw - o.margin - width
                : (vw - width) / 2;
        const y = o.position.startsWith("top") ? vh - o.margin - o.fontSize * 0.72 : o.margin;
        drawVisibleText(page, label, { font, size: o.fontSize, color, opacity: 1, x, y });
    });
    stamp(doc);
    return doc.save();
}

export interface WatermarkOptions {
    text: string;
    fontSize: number;
    opacity: number;
    /** Counter-clockwise degrees, as seen on the page. */
    angle: number;
    color: string;
    layout: "center" | "tile";
    pages: number[];
}

export async function addWatermark(file: Blob, o: WatermarkOptions) {
    const doc = await loadPdfDocument(file);
    const font = await embedLatinFont(doc, o.text, o.fontSize);
    const color = hexToRgb(o.color);
    const textWidth = font.widthOfTextAtSize(o.text, o.fontSize);
    const textHeight = font.heightAtSize(o.fontSize, { descender: false });
    const theta = (o.angle * Math.PI) / 180;
    const cos = Math.cos(theta);
    const sin = Math.sin(theta);
    const targets = new Set(o.pages);

    doc.getPages().forEach((page, i) => {
        if (!targets.has(i)) return;
        const { vw, vh } = visibleGeometry(page);
        const draw = (cx: number, cy: number) =>
            drawVisibleText(page, o.text, {
                font,
                size: o.fontSize,
                color,
                opacity: o.opacity,
                angle: o.angle,
                x: cx - (textWidth / 2) * cos + (textHeight / 2) * sin,
                y: cy - (textWidth / 2) * sin - (textHeight / 2) * cos,
            });
        if (o.layout === "center") {
            draw(vw / 2, vh / 2);
            return;
        }
        const stepX = textWidth * 1.6;
        const stepY = Math.max(textHeight * 5, 80);
        const reach = Math.hypot(vw, vh);
        for (let row = -reach; row < reach; row += stepY) {
            for (let col = -reach; col < reach; col += stepX) {
                // Rotate the grid around the page centre so rows follow the text angle.
                const cx = vw / 2 + col * cos - row * sin;
                const cy = vh / 2 + col * sin + row * cos;
                const pad = textWidth;
                if (cx < -pad || cx > vw + pad || cy < -pad || cy > vh + pad) continue;
                draw(cx, cy);
            }
        }
    });
    stamp(doc);
    return doc.save();
}

export interface PdfMetadata {
    title: string;
    author: string;
    subject: string;
    keywords: string;
    creator: string;
    producer: string;
}

export async function readMetadata(file: Blob): Promise<PdfMetadata> {
    const doc = await loadPdfDocument(file);
    return {
        title: doc.getTitle() ?? "",
        author: doc.getAuthor() ?? "",
        subject: doc.getSubject() ?? "",
        keywords: doc.getKeywords() ?? "",
        creator: doc.getCreator() ?? "",
        producer: doc.getProducer() ?? "",
    };
}

export async function writeMetadata(file: Blob, m: PdfMetadata) {
    const doc = await loadPdfDocument(file);
    doc.setTitle(m.title);
    doc.setAuthor(m.author);
    doc.setSubject(m.subject);
    doc.setKeywords(
        m.keywords
            .split(",")
            .map((k) => k.trim())
            .filter(Boolean),
    );
    doc.setCreator(m.creator);
    doc.setProducer(m.producer);
    doc.setModificationDate(new Date());
    return doc.save();
}

/** Re-saves with compact object streams; a cheap, text-preserving optimization. */
export async function optimizePdf(file: Blob, stripMetadata: boolean) {
    const doc = await loadPdfDocument(file);
    if (stripMetadata) {
        doc.setTitle("");
        doc.setAuthor("");
        doc.setSubject("");
        doc.setKeywords([]);
        doc.setCreator("");
    }
    doc.setProducer("PDFTools");
    return doc.save({ useObjectStreams: true });
}

export type ImageKind = "jpg" | "png";

export interface PreparedImage {
    kind: ImageKind;
    bytes: Uint8Array;
    /** Pixel size. */
    width: number;
    height: number;
}

export type PageSizeOption = "fit" | "a4" | "letter";

export interface ImagePdfOptions {
    pageSize: PageSizeOption;
    orientation: "auto" | "portrait" | "landscape";
    /** Margin in points. */
    margin: number;
}

const PAGE_SIZES = { a4: [595.28, 841.89], letter: [612, 792] } as const;

export async function buildImagePdf(images: PreparedImage[], o: ImagePdfOptions) {
    if (images.length === 0) throw new Error("Add at least one image");
    const doc = await PDFDocument.create();
    for (const image of images) {
        const embedded =
            image.kind === "jpg"
                ? await doc.embedJpg(image.bytes)
                : await doc.embedPng(image.bytes);
        // 0.75 maps CSS pixels to points so "fit" pages match how the image looks on screen.
        const naturalW = image.width * 0.75;
        const naturalH = image.height * 0.75;
        let pageW: number;
        let pageH: number;
        if (o.pageSize === "fit") {
            pageW = naturalW + o.margin * 2;
            pageH = naturalH + o.margin * 2;
        } else {
            const [w, h] = PAGE_SIZES[o.pageSize];
            const landscape =
                o.orientation === "auto"
                    ? image.width > image.height
                    : o.orientation === "landscape";
            [pageW, pageH] = landscape ? [h, w] : [w, h];
        }
        const page = doc.addPage([pageW, pageH]);
        const scale = Math.min(
            (pageW - o.margin * 2) / naturalW,
            (pageH - o.margin * 2) / naturalH,
        );
        const w = naturalW * scale;
        const h = naturalH * scale;
        page.drawImage(embedded, { x: (pageW - w) / 2, y: (pageH - h) / 2, width: w, height: h });
    }
    stamp(doc);
    return doc.save();
}

/** Builds a PDF whose pages are the given raster images, sized to the original pages. */
export async function buildRasterPdf(pages: { jpeg: Uint8Array; width: number; height: number }[]) {
    const doc = await PDFDocument.create();
    for (const p of pages) {
        const image = await doc.embedJpg(p.jpeg);
        const page = doc.addPage([p.width, p.height]);
        page.drawImage(image, { x: 0, y: 0, width: p.width, height: p.height });
    }
    stamp(doc);
    return doc.save();
}

/* ------------------------------------------------------------------ */
/* pdf.js (rendering & text). Browser only; loaded lazily.             */
/* ------------------------------------------------------------------ */

let pdfjsPromise: Promise<typeof import("pdfjs-dist")> | null = null;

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

export interface RenderedPage {
    canvas: HTMLCanvasElement;
    /** Page size in PDF points at scale 1. */
    width: number;
    height: number;
}

export interface PdfSession {
    numPages: number;
    renderPage(index: number, scale: number): Promise<RenderedPage>;
    renderPageToWidth(index: number, cssWidth: number): Promise<RenderedPage>;
    getText(index: number): Promise<string>;
    destroy(): Promise<void>;
}

export async function openPdf(file: Blob): Promise<PdfSession> {
    const pdfjs = await loadPdfjs();
    const task = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) });
    let doc: Awaited<typeof task.promise>;
    try {
        doc = await task.promise;
    } catch (error) {
        await task.destroy();
        if (error instanceof Error && error.name === "PasswordException")
            throw new EncryptedPdfError();
        throw new Error("This doesn’t look like a valid PDF");
    }

    const renderPage = async (index: number, scale: number): Promise<RenderedPage> => {
        const page = await doc.getPage(index + 1);
        const base = page.getViewport({ scale: 1 });
        const viewport = page.getViewport({ scale });
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.ceil(viewport.width));
        canvas.height = Math.max(1, Math.ceil(viewport.height));
        await page.render({ canvas, viewport }).promise;
        page.cleanup();
        return { canvas, width: base.width, height: base.height };
    };

    return {
        numPages: doc.numPages,
        renderPage,
        async renderPageToWidth(index, cssWidth) {
            const page = await doc.getPage(index + 1);
            const base = page.getViewport({ scale: 1 });
            const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
            return renderPage(index, (cssWidth * pixelRatio) / base.width);
        },
        async getText(index) {
            const page = await doc.getPage(index + 1);
            const content = await page.getTextContent();
            let text = "";
            for (const item of content.items) {
                if ("str" in item) {
                    text += item.str;
                    if (item.hasEOL) text += "\n";
                }
            }
            return text;
        },
        destroy: () => task.destroy(),
    };
}

export function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality?: number) {
    return new Promise<Blob>((resolve, reject) =>
        canvas.toBlob(
            (blob) => (blob ? resolve(blob) : reject(new Error("Could not encode image"))),
            type,
            quality,
        ),
    );
}

export interface PdfPreview {
    pages: number;
    /** JPEG data URL of the first page. */
    thumbnail: string;
    /** First page size in PDF points. */
    pageWidth: number;
    pageHeight: number;
}

export async function inspectPdf(file: Blob, thumbnailWidth = 240): Promise<PdfPreview> {
    const session = await openPdf(file);
    try {
        const { canvas, width, height } = await session.renderPageToWidth(0, thumbnailWidth);
        return {
            pages: session.numPages,
            thumbnail: canvas.toDataURL("image/jpeg", 0.82),
            pageWidth: width,
            pageHeight: height,
        };
    } finally {
        await session.destroy();
    }
}

/** Streams page thumbnails one by one so large documents appear progressively. */
export async function renderThumbnails(
    file: Blob,
    width: number,
    onThumbnail: (index: number, dataUrl: string) => void,
    signal?: AbortSignal,
) {
    const session = await openPdf(file);
    try {
        for (let i = 0; i < session.numPages; i++) {
            if (signal?.aborted) return;
            const { canvas } = await session.renderPageToWidth(i, width);
            onThumbnail(i, canvas.toDataURL("image/jpeg", 0.8));
        }
    } finally {
        await session.destroy();
    }
}

/** Re-renders every page as a JPEG; much smaller, but text is no longer selectable. */
export async function compressByRasterizing(
    file: Blob,
    o: { dpi: number; quality: number },
    onProgress?: (fraction: number) => void,
) {
    const session = await openPdf(file);
    try {
        const pages: { jpeg: Uint8Array; width: number; height: number }[] = [];
        for (let i = 0; i < session.numPages; i++) {
            const { canvas, width, height } = await session.renderPage(i, o.dpi / 72);
            const blob = await canvasToBlob(canvas, "image/jpeg", o.quality);
            pages.push({ jpeg: new Uint8Array(await blob.arrayBuffer()), width, height });
            onProgress?.((i + 1) / session.numPages);
            await yieldToUi();
        }
        return await buildRasterPdf(pages);
    } finally {
        await session.destroy();
    }
}

/** Decodes an image file (honouring EXIF orientation) into bytes pdf-lib can embed. */
export async function prepareImage(file: Blob): Promise<PreparedImage> {
    let bitmap: ImageBitmap;
    try {
        bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    } catch {
        throw new Error("This image format isn’t supported by your browser");
    }
    const canvas = document.createElement("canvas");
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const ctx = canvas.getContext("2d")!;
    const isPng = file.type === "image/png";
    if (!isPng) {
        ctx.fillStyle = "#fff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.drawImage(bitmap, 0, 0);
    bitmap.close();
    const blob = await canvasToBlob(canvas, isPng ? "image/png" : "image/jpeg", 0.95);
    return {
        kind: isPng ? "png" : "jpg",
        bytes: new Uint8Array(await blob.arrayBuffer()),
        width: canvas.width,
        height: canvas.height,
    };
}
