import { useCallback, useState } from "react";
import { FileSpreadsheet, Loader2, X } from "lucide-react";
import { Alert, Button, FileDropzone, formatBytes } from "@online-tools/ui";
import { excelAccept, readWorkbookFile } from "~/lib/excel";
import type { Sheet } from "~/lib/sheet";

export interface WorkbookSource {
    file: File;
    sheets: Sheet[];
}

export function useWorkbookSource(onChange?: () => void) {
    const [source, setSource] = useState<WorkbookSource | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const load = useCallback(
        async (file: File) => {
            setLoading(true);
            setError("");
            onChange?.();
            try {
                const sheets = await readWorkbookFile(file);
                setSource({ file, sheets });
            } catch (e) {
                setSource(null);
                setError(e instanceof Error ? e.message : "Could not read this file");
            } finally {
                setLoading(false);
            }
        },
        [onChange],
    );

    const clear = useCallback(() => {
        setSource(null);
        setError("");
        onChange?.();
    }, [onChange]);

    return { source, loading, error, load, clear };
}

export type WorkbookSourceState = ReturnType<typeof useWorkbookSource>;

/** Dropzone until a workbook is loaded, then a compact summary of the file. */
export function WorkbookPicker({ state }: { state: WorkbookSourceState }) {
    const { source, loading, error, load, clear } = state;

    if (!source) {
        return (
            <div className="grid gap-3">
                <FileDropzone
                    accept={excelAccept}
                    onFiles={([file]) => file && load(file)}
                    disabled={loading}
                    icon={
                        loading ? (
                            <Loader2 className="size-10 animate-spin" aria-hidden />
                        ) : (
                            <FileSpreadsheet className="size-10" aria-hidden />
                        )
                    }
                    title={
                        loading
                            ? "Reading your workbook…"
                            : "Drop an Excel file here, or click to browse"
                    }
                    description=".xlsx and .xlsm files. Your file stays on your device."
                />
                {error ? <Alert variant="error">{error}</Alert> : null}
            </div>
        );
    }

    return (
        <div className="flex items-center gap-4 rounded-xl border bg-muted/40 p-3">
            <span className="grid size-12 shrink-0 place-items-center rounded-lg bg-primary-soft text-primary">
                <FileSpreadsheet className="size-6" aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
                <p className="truncate font-medium" title={source.file.name}>
                    {source.file.name}
                </p>
                <p className="text-sm text-muted-foreground">
                    {source.sheets.length} {source.sheets.length === 1 ? "sheet" : "sheets"} ·{" "}
                    {formatBytes(source.file.size)}
                </p>
            </div>
            <Button variant="outline" size="sm" onClick={clear}>
                <X className="size-4" aria-hidden /> Change file
            </Button>
        </div>
    );
}
