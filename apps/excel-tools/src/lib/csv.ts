import { cellToText, type Cell, type Row } from "./sheet";

export type Delimiter = "," | ";" | "\t";

export const delimiterOptions: { value: Delimiter; label: string }[] = [
    { value: ",", label: "Comma" },
    { value: ";", label: "Semicolon" },
    { value: "\t", label: "Tab" },
];

/** Picks the separator that appears most often in the first line. */
export function detectDelimiter(text: string): Delimiter {
    const firstLine = text.replace(/^\uFEFF/, "").split(/\r?\n/, 1)[0] ?? "";
    let best: Delimiter = ",";
    let bestCount = 0;
    for (const { value } of delimiterOptions) {
        const count = firstLine.split(value).length - 1;
        if (count > bestCount) {
            best = value;
            bestCount = count;
        }
    }
    return best;
}

/** RFC 4180 style parser: quoted fields, doubled quotes, embedded line breaks, CRLF or LF. */
export function parseCsv(text: string, delimiter: Delimiter = ","): string[][] {
    const input = text.replace(/^\uFEFF/, "");
    const rows: string[][] = [];
    let row: string[] = [];
    let field = "";
    let quoted = false;

    for (let i = 0; i < input.length; i++) {
        const ch = input.charAt(i);
        if (quoted) {
            if (ch !== '"') field += ch;
            else if (input.charAt(i + 1) === '"') {
                field += '"';
                i++;
            } else quoted = false;
        } else if (ch === '"') {
            quoted = true;
        } else if (ch === delimiter) {
            row.push(field);
            field = "";
        } else if (ch === "\n" || ch === "\r") {
            if (ch === "\r" && input.charAt(i + 1) === "\n") i++;
            if (row.length > 0 || field !== "") {
                row.push(field);
                rows.push(row);
            }
            row = [];
            field = "";
        } else {
            field += ch;
        }
    }
    if (row.length > 0 || field !== "") {
        row.push(field);
        rows.push(row);
    }
    return rows;
}

export function formatCsv(rows: Row[], delimiter: Delimiter = ","): string {
    return rows
        .map((row) => row.map((cell) => escapeField(cellToText(cell), delimiter)).join(delimiter))
        .join("\n");
}

function escapeField(value: string, delimiter: Delimiter) {
    if (/["\r\n]/.test(value) || value.includes(delimiter)) {
        return `"${value.replaceAll('"', '""')}"`;
    }
    return value;
}

const numeric = /^[-+]?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?$/;

/** Turns numeric text into numbers, keeping leading zeros and long IDs as text. */
export function inferCell(value: string): Cell {
    if (value === "") return null;
    const leadingZero = /^[-+]?0\d/.test(value);
    const digits = value.replace(/\D/g, "").length;
    if (!numeric.test(value) || leadingZero || digits > 15) return value;
    return Number(value);
}

export function csvToRows(
    text: string,
    delimiter: Delimiter,
    { convert, hasHeader }: { convert: boolean; hasHeader: boolean },
): Row[] {
    return parseCsv(text, delimiter).map((cells, r) => {
        const keepText = !convert || (hasHeader && r === 0);
        return cells.map((value) => (keepText ? (value === "" ? null : value) : inferCell(value)));
    });
}
