import { PDFDocument, degrees } from "pdf-lib";
import { describe, expect, it } from "vitest";
import {
    addPageNumbers,
    addWatermark,
    buildImagePdf,
    describePages,
    extractPages,
    formatPageLabel,
    mergePdfs,
    optimizePdf,
    organizePdf,
    parseOptionalPageSet,
    parsePageSet,
    parseRangeGroups,
    readMetadata,
    removePages,
    rotatePdf,
    splitPdf,
    toPdfFilename,
    writeMetadata,
    zipBlob,
} from "./pdf";

/** Pages get distinct widths (100, 110, 120…) so order is easy to assert. */
async function makePdf(pageCount: number, baseWidth = 100) {
    const doc = await PDFDocument.create();
    for (let i = 0; i < pageCount; i++) doc.addPage([baseWidth + i * 10, 300]);
    return new Blob([(await doc.save()) as BlobPart], { type: "application/pdf" });
}

const widths = async (bytes: Uint8Array) =>
    (await PDFDocument.load(bytes)).getPages().map((p) => p.getWidth());

describe("mergePdfs", () => {
    it("concatenates pages in the given order", async () => {
        const progress: number[] = [];
        const { bytes, pages } = await mergePdfs(
            [await makePdf(2, 100), await makePdf(1, 200), await makePdf(3, 300)],
            (f) => progress.push(f),
        );
        expect(pages).toBe(6);
        expect(await widths(bytes)).toEqual([100, 110, 200, 300, 310, 320]);
        expect(progress.at(-1)).toBe(1);
    });

    it("rejects data that is not a PDF", async () => {
        await expect(mergePdfs([new Blob(["nope"])])).rejects.toThrow();
    });
});

describe("page ranges", () => {
    it("parses numbers, ranges and open ends", () => {
        expect(parseRangeGroups("1-3, 5, 8-", 10)).toEqual([[0, 1, 2], [4], [7, 8, 9]]);
        expect(parseRangeGroups("2 - 3", 5)).toEqual([[1, 2]]);
        expect(parseRangeGroups("-2", 5)).toEqual([[0, 1]]);
        expect(parsePageSet("3, 1-2, 2", 5)).toEqual([0, 1, 2]);
        expect(parseOptionalPageSet("  ", 3)).toEqual([0, 1, 2]);
    });

    it("explains invalid input", () => {
        expect(() => parseRangeGroups("", 5)).toThrow(/at least one/);
        expect(() => parseRangeGroups("abc", 5)).toThrow(/isn’t a valid/);
        expect(() => parseRangeGroups("9", 5)).toThrow(/only 5 pages/);
        expect(() => parseRangeGroups("4-2", 5)).toThrow(/backwards/);
        expect(() => parseRangeGroups("0", 5)).toThrow(/start at 1/);
    });

    it("describes index lists compactly", () => {
        expect(describePages([0, 1, 2, 4, 6, 7])).toBe("1–3, 5, 7–8");
    });
});

describe("page operations", () => {
    it("extracts and removes pages", async () => {
        const pdf = await makePdf(5);
        expect(await widths(await extractPages(pdf, [4, 0]))).toEqual([140, 100]);
        expect(await widths(await removePages(pdf, [0, 2]))).toEqual([110, 130, 140]);
        await expect(removePages(pdf, [0, 1, 2, 3, 4])).rejects.toThrow(/every page/);
    });

    it("splits into one document per group", async () => {
        const parts = await splitPdf(await makePdf(5), [[0, 1], [2], [3, 4]]);
        expect(await Promise.all(parts.map(widths))).toEqual([[100, 110], [120], [130, 140]]);
    });

    it("reorders, rotates and drops pages", async () => {
        const out = await organizePdf(await makePdf(3), [
            { index: 2, rotation: 90 },
            { index: 0, rotation: 0 },
        ]);
        const doc = await PDFDocument.load(out);
        expect(doc.getPages().map((p) => [p.getWidth(), p.getRotation().angle])).toEqual([
            [120, 90],
            [100, 0],
        ]);
    });

    it("rotates selected pages relative to their current rotation", async () => {
        const source = await PDFDocument.create();
        source.addPage([100, 100]).setRotation(degrees(90));
        source.addPage([100, 100]);
        const bytes = await rotatePdf(new Blob([(await source.save()) as BlobPart]), [0], -180);
        const doc = await PDFDocument.load(bytes);
        expect(doc.getPages().map((p) => p.getRotation().angle)).toEqual([270, 0]);
    });
});

describe("page numbers and watermark", () => {
    it("formats labels", () => {
        expect(formatPageLabel("Page {n} of {total}", 2, 9)).toBe("Page 2 of 9");
    });

    it("stamps only the chosen pages and keeps the page count", async () => {
        const pdf = await makePdf(3);
        const bytes = await addPageNumbers(pdf, {
            position: "bottom-center",
            format: "{n}/{total}",
            startAt: 1,
            fontSize: 12,
            margin: 24,
            color: "#000000",
            pages: [1, 2],
        });
        const doc = await PDFDocument.load(bytes);
        expect(doc.getPageCount()).toBe(3);
        const sizes = await Promise.all(
            doc.getPages().map((p) => p.node.Contents()?.toString().length ?? 0),
        );
        expect(sizes[1]).toBeGreaterThan(0);
    });

    it("watermarks rotated pages in both layouts", async () => {
        const source = await PDFDocument.create();
        source.addPage([300, 400]).setRotation(degrees(90));
        const file = new Blob([(await source.save()) as BlobPart]);
        for (const layout of ["center", "tile"] as const) {
            const bytes = await addWatermark(file, {
                text: "DRAFT",
                fontSize: 48,
                opacity: 0.3,
                angle: 45,
                color: "#ff0000",
                layout,
                pages: [0],
            });
            expect((await PDFDocument.load(bytes)).getPageCount()).toBe(1);
        }
    });

    it("rejects text the built-in font cannot encode", async () => {
        await expect(
            addWatermark(await makePdf(1), {
                text: "草稿",
                fontSize: 40,
                opacity: 0.5,
                angle: 0,
                color: "#000000",
                layout: "center",
                pages: [0],
            }),
        ).rejects.toThrow(/Latin/);
    });
});

describe("metadata and optimization", () => {
    it("round-trips metadata fields", async () => {
        const bytes = await writeMetadata(await makePdf(1), {
            title: "Report",
            author: "Ada",
            subject: "Q4",
            keywords: "a, b ,c",
            creator: "Me",
            producer: "Tool",
        });
        expect(await readMetadata(new Blob([bytes as BlobPart]))).toEqual({
            title: "Report",
            author: "Ada",
            subject: "Q4",
            keywords: "a b c",
            creator: "Me",
            producer: "Tool",
        });
    });

    it("optimizes while keeping every page", async () => {
        const bytes = await optimizePdf(await makePdf(4), true);
        expect((await PDFDocument.load(bytes)).getPageCount()).toBe(4);
    });
});

describe("buildImagePdf", () => {
    // 1x1 transparent PNG.
    const png = Uint8Array.from(
        atob(
            "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
        ),
        (c) => c.charCodeAt(0),
    );
    const image = { kind: "png" as const, bytes: png, width: 400, height: 200 };

    it("sizes pages to the image or to a paper format", async () => {
        const fit = await PDFDocument.load(
            await buildImagePdf([image], { pageSize: "fit", orientation: "auto", margin: 0 }),
        );
        expect(fit.getPage(0).getSize()).toEqual({ width: 300, height: 150 });

        const a4 = await PDFDocument.load(
            await buildImagePdf([image, image], {
                pageSize: "a4",
                orientation: "auto",
                margin: 20,
            }),
        );
        expect(a4.getPageCount()).toBe(2);
        // Wide image on auto orientation → landscape page.
        expect(a4.getPage(0).getWidth()).toBeGreaterThan(a4.getPage(0).getHeight());
    });

    it("requires at least one image", async () => {
        await expect(
            buildImagePdf([], { pageSize: "fit", orientation: "auto", margin: 0 }),
        ).rejects.toThrow();
    });
});

describe("helpers", () => {
    it("sanitizes file names", () => {
        expect(toPdfFilename("  my/report:v2.PDF ")).toBe("myreportv2.pdf");
        expect(toPdfFilename("", "merged")).toBe("merged.pdf");
    });

    it("zips entries", async () => {
        const blob = zipBlob({ "a.txt": new Uint8Array([1, 2, 3]) });
        const bytes = new Uint8Array(await blob.arrayBuffer());
        expect(String.fromCharCode(...bytes.slice(0, 2))).toBe("PK");
    });
});
