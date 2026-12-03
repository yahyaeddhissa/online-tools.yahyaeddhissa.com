import { describe, expect, it } from "vitest";
import { csvToRows, detectDelimiter, formatCsv, inferCell, parseCsv } from "./csv";
import { readWorkbookFile, writeWorkbook, XLSX_MIME } from "./excel";
import { cellToText, mergeRows, toJsonRows, uniqueHeaders } from "./sheet";

describe("csv", () => {
    it("parses quoted fields, doubled quotes, embedded newlines and CRLF", () => {
        expect(parseCsv('a,"b, c","say ""hi"""\r\n1,"two\nlines",3\r\n')).toEqual([
            ["a", "b, c", 'say "hi"'],
            ["1", "two\nlines", "3"],
        ]);
    });

    it("skips blank lines and honours the delimiter", () => {
        expect(parseCsv("a;b\n\nc;d", ";")).toEqual([
            ["a", "b"],
            ["c", "d"],
        ]);
    });

    it("detects the delimiter from the first line", () => {
        expect(detectDelimiter("name;age;city\n1;2;3")).toBe(";");
        expect(detectDelimiter("a\tb\tc,d")).toBe("\t");
        expect(detectDelimiter("single")).toBe(",");
    });

    it("quotes only the fields that need it", () => {
        expect(formatCsv([["plain", 'has "quote"', "a,b", 12, null]], ",")).toBe(
            'plain,"has ""quote""","a,b",12,',
        );
    });

    it("infers numbers but keeps leading zeros and long IDs as text", () => {
        expect(inferCell("42")).toBe(42);
        expect(inferCell("-3.5")).toBe(-3.5);
        expect(inferCell("007")).toBe("007");
        expect(inferCell("12345678901234567890")).toBe("12345678901234567890");
        expect(inferCell("")).toBe(null);
    });

    it("keeps the header row as text when converting", () => {
        expect(csvToRows("1,2\n3,x", ",", { convert: true, hasHeader: true })).toEqual([
            ["1", "2"],
            [3, "x"],
        ]);
    });
});

describe("sheet helpers", () => {
    it("formats dates as plain dates when they are at midnight UTC", () => {
        expect(cellToText(new Date("2024-01-02T00:00:00Z"))).toBe("2024-01-02");
        expect(cellToText(new Date("2024-01-02T10:30:00Z"))).toBe("2024-01-02T10:30:00.000Z");
    });

    it("makes headers unique and non-empty", () => {
        expect(uniqueHeaders(["Name", " ", "Name", "Name_2", "Name"])).toEqual([
            "Name",
            "column_2",
            "Name_2",
            "Name_2_2",
            "Name_3",
        ]);
    });

    it("builds JSON objects from the header row", () => {
        expect(
            toJsonRows(
                [["id", "when", "note"], [1, new Date("2024-01-02T00:00:00Z"), null], [2]],
                true,
            ),
        ).toEqual([
            { id: 1, when: "2024-01-02T00:00:00.000Z", note: null },
            { id: 2, when: null, note: null },
        ]);
    });

    it("keeps only the first header when merging", () => {
        const a = [
            ["id", "v"],
            [1, "a"],
        ];
        const b = [
            ["id", "v"],
            [2, "b"],
        ];
        expect(
            mergeRows(
                [
                    { label: "a", rows: a },
                    { label: "b", rows: b },
                ],
                { hasHeader: true, addSource: true },
            ),
        ).toEqual([
            ["Source", "id", "v"],
            ["a", 1, "a"],
            ["b", 2, "b"],
        ]);
    });
});

describe("xlsx", () => {
    it("round-trips values and sanitises sheet names", async () => {
        const blob = await writeWorkbook([
            {
                name: "Q1/2024",
                rows: [
                    ["id", "amount", "paid"],
                    [1, 9.5, true],
                    [2, null, false],
                ],
                hasHeader: true,
            },
            { name: "Q1/2024", rows: [["x"]] },
        ]);
        const file = new File([blob], "book.xlsx", { type: XLSX_MIME });

        const sheets = await readWorkbookFile(file);

        expect(sheets.map((s) => s.name)).toEqual(["Q1 2024", "Q1 2024 (2)"]);
        expect(sheets[0]?.rows).toEqual([
            ["id", "amount", "paid"],
            [1, 9.5, true],
            [2, null, false],
        ]);
    });

    it("rejects files that are not workbooks", async () => {
        await expect(readWorkbookFile(new File(["nope"], "bad.xlsx"))).rejects.toThrow(
            /Only .xlsx and .xlsm/,
        );
    });
});
