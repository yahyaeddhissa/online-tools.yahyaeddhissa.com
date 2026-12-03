export type Cell = string | number | boolean | Date | null;
export type Row = Cell[];

export interface Sheet {
    name: string;
    rows: Row[];
    hasHeader?: boolean;
}

export function cellToText(cell: Cell): string {
    if (cell === null) return "";
    if (cell instanceof Date) return formatDate(cell);
    return String(cell);
}

function formatDate(date: Date) {
    if (Number.isNaN(date.getTime())) return "";
    const iso = date.toISOString();
    return iso.endsWith("T00:00:00.000Z") ? iso.slice(0, 10) : iso;
}

export function columnCount(rows: Row[]) {
    return rows.reduce((max, row) => Math.max(max, row.length), 0);
}

export function describeRows(rows: Row[]) {
    const columns = columnCount(rows);
    const rowLabel = rows.length === 1 ? "row" : "rows";
    const columnLabel = columns === 1 ? "column" : "columns";
    return `${rows.length} ${rowLabel} × ${columns} ${columnLabel}`;
}

export function baseName(filename: string) {
    return filename.replace(/\.[^.]+$/, "") || "file";
}

/** Blank or duplicate header names get a stable, unique fallback so JSON keys never collide. */
export function uniqueHeaders(header: Row): string[] {
    const used = new Set<string>();
    return header.map((cell, i) => {
        const base = cellToText(cell).trim() || `column_${i + 1}`;
        let name = base;
        for (let n = 2; used.has(name); n++) name = `${base}_${n}`;
        used.add(name);
        return name;
    });
}

export function jsonValue(cell: Cell): string | number | boolean | null {
    if (cell instanceof Date) return Number.isNaN(cell.getTime()) ? null : cell.toISOString();
    return cell;
}

export function toJsonRows(rows: Row[], hasHeader: boolean): unknown[] {
    if (!hasHeader) return rows.map((row) => row.map(jsonValue));
    const [header = [], ...body] = rows;
    const keys = uniqueHeaders(header);
    return body.map((row) =>
        Object.fromEntries(keys.map((key, i) => [key, jsonValue(row[i] ?? null)])),
    );
}

/** Stacks several sheets into one. With a header, only the first input keeps its header row. */
export function mergeRows(
    inputs: { label: string; rows: Row[] }[],
    { hasHeader, addSource }: { hasHeader: boolean; addSource: boolean },
): Row[] {
    const merged: Row[] = [];
    inputs.forEach(({ label, rows }, index) => {
        const skipHeader = hasHeader && index > 0;
        rows.forEach((row, r) => {
            if (skipHeader && r === 0) return;
            const isHeader = hasHeader && r === 0;
            merged.push(addSource ? [isHeader ? "Source" : label, ...row] : row);
        });
    });
    return merged;
}
