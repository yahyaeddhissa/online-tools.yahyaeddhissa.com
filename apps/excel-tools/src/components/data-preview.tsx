import { cellToText, columnCount, type Row } from "~/lib/sheet";

/** First rows of a sheet as a scrollable table. Only the top rows are rendered. */
export function DataPreview({
    rows,
    hasHeader = false,
    limit = 12,
}: {
    rows: Row[];
    hasHeader?: boolean;
    limit?: number;
}) {
    if (rows.length === 0) {
        return (
            <p className="rounded-xl border border-dashed py-10 text-center text-sm text-muted-foreground">
                This sheet is empty.
            </p>
        );
    }

    const shown = rows.slice(0, limit);
    const width = columnCount(shown);

    return (
        <div className="grid gap-2">
            <div className="max-h-80 overflow-auto rounded-lg border">
                <table className="w-full border-collapse text-left text-sm">
                    <tbody>
                        {shown.map((row, r) => {
                            const isHeader = hasHeader && r === 0;
                            const Tag = isHeader ? "th" : "td";
                            return (
                                <tr key={r} className={isHeader ? "bg-muted" : "odd:bg-muted/30"}>
                                    {Array.from({ length: width }, (_, c) => (
                                        <Tag
                                            key={c}
                                            className="max-w-64 truncate border-b border-r px-3 py-1.5 font-normal last:border-r-0"
                                        >
                                            {cellToText(row[c] ?? null)}
                                        </Tag>
                                    ))}
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
            {rows.length > limit ? (
                <p className="text-xs text-muted-foreground">
                    Showing the first {limit} of {rows.length} rows.
                </p>
            ) : null}
        </div>
    );
}
