import { Workbook, type Worksheet } from "exceljs";
import { cellToText, type Cell, type Row, type Sheet } from "./sheet";

export const XLSX_MIME = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
export const excelAccept = ".xlsx,.xlsm";

const MAX_SHEET_NAME = 31;

function normalizeCell(value: unknown): Cell {
    if (value === null || value === undefined) return null;
    if (
        typeof value === "string" ||
        typeof value === "number" ||
        typeof value === "boolean" ||
        value instanceof Date
    ) {
        return value;
    }
    if (typeof value === "object") {
        const v = value as Record<string, unknown>;
        if (Array.isArray(v.richText)) {
            return v.richText.map((part: { text?: string }) => part.text ?? "").join("");
        }
        if ("result" in v) return normalizeCell(v.result);
        if ("text" in v) return normalizeCell(v.text);
        if ("error" in v) return String(v.error);
        return null;
    }
    return String(value);
}

function readSheet(ws: Worksheet): Row[] {
    const rows: Row[] = [];
    ws.eachRow({ includeEmpty: true }, (row) => {
        const cells: Row = [];
        for (let c = 1; c <= ws.columnCount; c++) cells.push(normalizeCell(row.getCell(c).value));
        rows.push(cells);
    });
    // Formatted-but-empty rows at the bottom of a sheet are not data.
    let end = rows.length;
    while (end > 0 && rows[end - 1]?.every((cell) => cell === null)) end--;
    return rows.slice(0, end);
}

/** Excel rejects names with these characters or longer than 31 characters. */
function sheetTitle(name: string, used: Set<string>) {
    const clean =
        name
            .replace(/[\\/?*[\]:]/g, " ")
            .trim()
            .slice(0, MAX_SHEET_NAME) || "Sheet";
    let title = clean;
    for (let n = 2; used.has(title.toLowerCase()); n++) {
        const suffix = ` (${n})`;
        title = clean.slice(0, MAX_SHEET_NAME - suffix.length) + suffix;
    }
    used.add(title.toLowerCase());
    return title;
}

function applyLayout(ws: Worksheet, sheet: Sheet) {
    const sample = sheet.rows.slice(0, 500);
    const columns = Math.max(0, ...sample.map((row) => row.length));
    for (let c = 1; c <= columns; c++) {
        const longest = Math.max(0, ...sample.map((row) => cellToText(row[c - 1] ?? null).length));
        ws.getColumn(c).width = Math.min(Math.max(longest + 2, 8), 60);
    }
    if (sheet.hasHeader && sheet.rows.length > 0) {
        ws.getRow(1).font = { bold: true };
        ws.views = [{ state: "frozen", ySplit: 1 }];
    }
}

export async function readWorkbookFile(file: File): Promise<Sheet[]> {
    let workbook: Workbook;
    try {
        workbook = new Workbook();
        await workbook.xlsx.load(await file.arrayBuffer());
    } catch {
        throw new Error(
            `Could not read ${file.name}. Only .xlsx and .xlsm workbooks are supported.`,
        );
    }
    if (workbook.worksheets.length === 0) throw new Error(`${file.name} contains no sheets.`);
    return workbook.worksheets.map((ws) => ({ name: ws.name, rows: readSheet(ws) }));
}

export async function writeWorkbook(sheets: Sheet[]): Promise<Blob> {
    const workbook = new Workbook();
    const used = new Set<string>();
    for (const sheet of sheets) {
        const ws = workbook.addWorksheet(sheetTitle(sheet.name, used));
        for (const row of sheet.rows) ws.addRow(row);
        applyLayout(ws, sheet);
    }
    const buffer = await workbook.xlsx.writeBuffer();
    return new Blob([buffer], { type: XLSX_MIME });
}
