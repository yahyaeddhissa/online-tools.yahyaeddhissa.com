import { PDFDocument } from "pdf-lib";
import { describe, expect, it } from "vitest";
import { mergePdfs, toPdfFilename } from "./pdf";

async function makePdf(pageCount: number, width = 200) {
    const doc = await PDFDocument.create();
    for (let i = 0; i < pageCount; i++) doc.addPage([width, 300]);
    return new Blob([(await doc.save()) as BlobPart], { type: "application/pdf" });
}

describe("mergePdfs", () => {
    it("concatenates pages in the given order", async () => {
        const progress: number[] = [];
        const { bytes, pages } = await mergePdfs(
            [await makePdf(2, 100), await makePdf(1, 200), await makePdf(3, 300)],
            (f) => progress.push(f),
        );
        expect(pages).toBe(6);
        const merged = await PDFDocument.load(bytes);
        expect(merged.getPages().map((p) => p.getWidth())).toEqual([100, 100, 200, 300, 300, 300]);
        expect(progress.at(-1)).toBe(1);
    });

    it("rejects data that is not a PDF", async () => {
        await expect(mergePdfs([new Blob(["nope"])])).rejects.toThrow();
    });
});

describe("toPdfFilename", () => {
    it("sanitizes and appends the extension", () => {
        expect(toPdfFilename("  my/report:v2.PDF ")).toBe("myreportv2.pdf");
        expect(toPdfFilename("")).toBe("merged.pdf");
    });
});
