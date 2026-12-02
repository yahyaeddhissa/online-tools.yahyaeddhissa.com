import { useCallback, useState } from "react";
import { FileUp, Loader2, X } from "lucide-react";
import { Alert, Button, FileDropzone, formatBytes } from "@online-tools/ui";
import { inspectPdf, type PdfPreview } from "~/lib/pdf";

export interface PdfSource extends PdfPreview {
    file: File;
}

export function usePdfSource(onChange?: () => void) {
    const [source, setSource] = useState<PdfSource | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const load = useCallback(
        async (file: File) => {
            setLoading(true);
            setError("");
            onChange?.();
            try {
                const preview = await inspectPdf(file);
                setSource({ file, ...preview });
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

export type PdfSourceState = ReturnType<typeof usePdfSource>;

/** Dropzone until a PDF is loaded, then a compact summary with its first page. */
export function PdfSourcePicker({
    state,
    title = "Drop a PDF here, or click to browse",
}: {
    state: PdfSourceState;
    title?: string;
}) {
    const { source, loading, error, load, clear } = state;

    if (!source) {
        return (
            <div className="grid gap-3">
                <FileDropzone
                    accept=".pdf,application/pdf"
                    onFiles={([file]) => file && load(file)}
                    disabled={loading}
                    icon={
                        loading ? (
                            <Loader2 className="size-10 animate-spin" aria-hidden />
                        ) : (
                            <FileUp className="size-10" aria-hidden />
                        )
                    }
                    title={loading ? "Reading your PDF…" : title}
                    description="Your file stays on your device."
                />
                {error ? <Alert variant="error">{error}</Alert> : null}
            </div>
        );
    }

    return (
        <div className="flex items-center gap-4 rounded-xl border bg-muted/40 p-3">
            <img
                src={source.thumbnail}
                alt={`First page of ${source.file.name}`}
                className="h-20 w-15 shrink-0 rounded-md border bg-white object-contain"
            />
            <div className="min-w-0 flex-1">
                <p className="truncate font-medium" title={source.file.name}>
                    {source.file.name}
                </p>
                <p className="text-sm text-muted-foreground">
                    {source.pages} {source.pages === 1 ? "page" : "pages"} ·{" "}
                    {formatBytes(source.file.size)}
                </p>
            </div>
            <Button variant="outline" size="sm" onClick={clear}>
                <X className="size-4" aria-hidden /> Change file
            </Button>
        </div>
    );
}
