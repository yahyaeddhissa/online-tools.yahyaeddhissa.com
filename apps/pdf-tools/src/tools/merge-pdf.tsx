import { useCallback, useMemo, useState } from "react";
import {
    AlertCircle,
    ArrowDownAZ,
    ArrowLeftRight,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    Combine,
    Download,
    FileStack,
    GripVertical,
    Loader2,
    RotateCcw,
    Trash2,
    X,
} from "lucide-react";
import {
    Button,
    Card,
    CardBody,
    Field,
    FileDropzone,
    Input,
    Progress,
    cn,
    downloadBlob,
    formatBytes,
} from "@online-tools/ui";
import { inspectPdf, mergePdfs, toPdfFilename } from "~/lib/pdf";

interface PdfItem {
    id: string;
    file: File;
    status: "loading" | "ready" | "error";
    pages?: number;
    thumbnail?: string;
    error?: string;
}

interface MergeResult {
    blob: Blob;
    filename: string;
    pages: number;
    files: number;
}

const ACCEPT = ".pdf,application/pdf";

export default function MergePdf() {
    const [items, setItems] = useState<PdfItem[]>([]);
    const [name, setName] = useState("merged");
    const [progress, setProgress] = useState<number | null>(null);
    const [result, setResult] = useState<MergeResult | null>(null);
    const [error, setError] = useState("");
    const [dragId, setDragId] = useState<string | null>(null);
    const [overId, setOverId] = useState<string | null>(null);

    const patch = useCallback((id: string, changes: Partial<PdfItem>) => {
        setItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...changes } : item)));
    }, []);

    const update = (next: (items: PdfItem[]) => PdfItem[]) => {
        setResult(null);
        setError("");
        setItems(next);
    };

    const addFiles = async (files: File[]) => {
        const fresh: PdfItem[] = files.map((file) => ({
            id: crypto.randomUUID(),
            file,
            status: "loading",
        }));
        update((prev) => [...prev, ...fresh]);
        for (const item of fresh) {
            try {
                patch(item.id, { status: "ready", ...(await inspectPdf(item.file)) });
            } catch (e) {
                patch(item.id, {
                    status: "error",
                    error: e instanceof Error ? e.message : "Could not read this file",
                });
            }
        }
    };

    const move = (from: number, to: number) => {
        if (from === to || to < 0 || to >= items.length) return;
        update((prev) => {
            const next = [...prev];
            const [moved] = next.splice(from, 1);
            next.splice(to, 0, moved!);
            return next;
        });
    };

    const remove = (id: string) => update((prev) => prev.filter((item) => item.id !== id));

    const ready = useMemo(() => items.filter((i) => i.status === "ready"), [items]);
    const loading = items.some((i) => i.status === "loading");
    const failed = items.filter((i) => i.status === "error").length;
    const totalPages = ready.reduce((sum, i) => sum + (i.pages ?? 0), 0);
    const totalSize = ready.reduce((sum, i) => sum + i.file.size, 0);
    const merging = progress !== null;
    const canMerge = ready.length >= 2 && !loading && !merging;

    const merge = async () => {
        setResult(null);
        setError("");
        setProgress(0);
        try {
            const { bytes, pages } = await mergePdfs(
                ready.map((i) => i.file),
                setProgress,
            );
            setResult({
                blob: new Blob([bytes as BlobPart], { type: "application/pdf" }),
                filename: toPdfFilename(name, "merged"),
                pages,
                files: ready.length,
            });
        } catch (e) {
            setError(
                e instanceof Error && e.message
                    ? `Merging failed: ${e.message}`
                    : "Merging failed. One of the files may be damaged.",
            );
        } finally {
            setProgress(null);
        }
    };

    const reset = () => {
        setItems([]);
        setResult(null);
        setError("");
    };

    return (
        <Card>
            <CardBody className="gap-6">
                {items.length === 0 ? (
                    <FileDropzone
                        multiple
                        accept={ACCEPT}
                        onFiles={addFiles}
                        icon={<FileStack className="size-10" aria-hidden />}
                        title="Drop PDF files here, or click to browse"
                        description="Add two or more files. They stay on your device."
                    />
                ) : (
                    <>
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h2 className="font-semibold">
                                    {items.length} {items.length === 1 ? "file" : "files"}
                                </h2>
                                <p className="text-sm text-muted-foreground">
                                    Drag cards, or use the arrows, to set the order.
                                </p>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                <Button
                                    size="sm"
                                    variant="outline"
                                    disabled={items.length < 2}
                                    onClick={() =>
                                        update((prev) =>
                                            [...prev].sort((a, b) =>
                                                a.file.name.localeCompare(b.file.name, undefined, {
                                                    numeric: true,
                                                }),
                                            ),
                                        )
                                    }
                                >
                                    <ArrowDownAZ className="size-4" aria-hidden /> Sort by name
                                </Button>
                                <Button
                                    size="sm"
                                    variant="outline"
                                    disabled={items.length < 2}
                                    onClick={() => update((prev) => [...prev].reverse())}
                                >
                                    <ArrowLeftRight className="size-4" aria-hidden /> Reverse
                                </Button>
                                <Button size="sm" variant="ghost" onClick={reset}>
                                    <Trash2 className="size-4" aria-hidden /> Clear all
                                </Button>
                            </div>
                        </div>

                        <ol className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                            {items.map((item, index) => (
                                <li
                                    key={item.id}
                                    draggable
                                    onDragStart={(e) => {
                                        setDragId(item.id);
                                        e.dataTransfer.effectAllowed = "move";
                                        e.dataTransfer.setData("text/plain", item.id);
                                    }}
                                    onDragOver={(e) => {
                                        if (!dragId) return;
                                        e.preventDefault();
                                        setOverId(item.id);
                                    }}
                                    onDrop={(e) => {
                                        e.preventDefault();
                                        const from = items.findIndex((i) => i.id === dragId);
                                        if (from >= 0) move(from, index);
                                        setDragId(null);
                                        setOverId(null);
                                    }}
                                    onDragEnd={() => {
                                        setDragId(null);
                                        setOverId(null);
                                    }}
                                    className={cn(
                                        "group relative flex flex-col overflow-hidden rounded-xl border bg-surface shadow-xs transition",
                                        dragId === item.id && "opacity-40",
                                        overId === item.id &&
                                        dragId !== item.id &&
                                        "ring-2 ring-primary",
                                        item.status === "error" && "border-destructive/40",
                                    )}
                                >
                                    <div className="relative grid aspect-3/4 place-items-center overflow-hidden bg-muted">
                                        {item.status === "ready" && item.thumbnail ? (
                                            <img
                                                src={item.thumbnail}
                                                alt={`First page of ${item.file.name}`}
                                                draggable={false}
                                                className="size-full bg-white object-contain"
                                            />
                                        ) : item.status === "loading" ? (
                                            <Loader2
                                                className="size-6 animate-spin text-muted-foreground"
                                                aria-label="Reading file"
                                            />
                                        ) : (
                                            <div className="grid justify-items-center gap-2 px-3 text-center">
                                                <AlertCircle
                                                    className="size-6 text-destructive"
                                                    aria-hidden
                                                />
                                                <p className="text-xs text-destructive">
                                                    {item.error}
                                                </p>
                                            </div>
                                        )}

                                        <span className="absolute top-2 left-2 grid size-6 place-items-center rounded-full bg-foreground/85 text-xs font-semibold text-background tabular-nums">
                                            {index + 1}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => remove(item.id)}
                                            aria-label={`Remove ${item.file.name}`}
                                            className="absolute top-2 right-2 grid size-7 cursor-pointer place-items-center rounded-full bg-foreground/85 text-background transition-colors hover:bg-destructive"
                                        >
                                            <X className="size-4" aria-hidden />
                                        </button>
                                    </div>

                                    <div className="grid gap-2 p-3">
                                        <div className="min-w-0">
                                            <p
                                                className="truncate text-sm font-medium"
                                                title={item.file.name}
                                            >
                                                {item.file.name}
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                {item.pages
                                                    ? `${item.pages} ${item.pages === 1 ? "page" : "pages"} · `
                                                    : ""}
                                                {formatBytes(item.file.size)}
                                            </p>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <GripVertical
                                                className="size-4 cursor-grab text-muted-foreground"
                                                aria-hidden
                                            />
                                            <div className="flex gap-1">
                                                <button
                                                    type="button"
                                                    onClick={() => move(index, index - 1)}
                                                    disabled={index === 0}
                                                    aria-label={`Move ${item.file.name} earlier`}
                                                    className="grid size-7 cursor-pointer place-items-center rounded-md border hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
                                                >
                                                    <ChevronLeft className="size-4" aria-hidden />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => move(index, index + 1)}
                                                    disabled={index === items.length - 1}
                                                    aria-label={`Move ${item.file.name} later`}
                                                    className="grid size-7 cursor-pointer place-items-center rounded-md border hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
                                                >
                                                    <ChevronRight className="size-4" aria-hidden />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </li>
                            ))}
                        </ol>

                        <FileDropzone
                            multiple
                            compact
                            accept={ACCEPT}
                            onFiles={addFiles}
                            title="Add more PDFs"
                            description="Drop files here or click to browse"
                        />

                        <div className="grid gap-5 border-t pt-6">
                            {result ? (
                                <div
                                    role="status"
                                    className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-success/30 bg-success-soft p-4"
                                >
                                    <div className="flex items-center gap-3">
                                        <CheckCircle2
                                            className="size-8 shrink-0 text-success"
                                            aria-hidden
                                        />
                                        <div>
                                            <p className="font-semibold">
                                                Your merged PDF is ready
                                            </p>
                                            <p className="text-sm text-muted-foreground">
                                                {result.filename} · {result.files} files ·{" "}
                                                {result.pages} pages ·{" "}
                                                {formatBytes(result.blob.size)}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                        <Button
                                            size="lg"
                                            onClick={() =>
                                                downloadBlob(result.blob, result.filename)
                                            }
                                            autoFocus
                                        >
                                            <Download className="size-4" aria-hidden /> Download
                                        </Button>
                                        <Button size="lg" variant="outline" onClick={reset}>
                                            <RotateCcw className="size-4" aria-hidden /> Start over
                                        </Button>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex flex-wrap items-end justify-between gap-4">
                                    <div className="grid gap-1">
                                        <Field label="File name" className="w-full sm:w-64">
                                            {(id) => (
                                                <div className="relative">
                                                    <Input
                                                        id={id}
                                                        value={name}
                                                        onChange={(e) => setName(e.target.value)}
                                                        placeholder="merged"
                                                        autoComplete="off"
                                                        className="pr-12"
                                                    />
                                                    <span
                                                        aria-hidden
                                                        className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-sm text-muted-foreground"
                                                    >
                                                        .pdf
                                                    </span>
                                                </div>
                                            )}
                                        </Field>
                                    </div>
                                    <div className="flex flex-col items-end gap-2">
                                        <p
                                            className="text-sm text-muted-foreground"
                                            aria-live="polite"
                                        >
                                            {loading
                                                ? "Reading files…"
                                                : ready.length < 2
                                                    ? "Add at least two valid PDFs to merge"
                                                    : `${ready.length} files · ${totalPages} pages · ${formatBytes(totalSize)}`}
                                            {failed > 0 && !loading ? ` · ${failed} skipped` : ""}
                                        </p>
                                        <Button
                                            size="lg"
                                            onClick={merge}
                                            disabled={!canMerge}
                                            loading={merging}
                                        >
                                            {!merging ? (
                                                <Combine className="size-4" aria-hidden />
                                            ) : null}
                                            {merging
                                                ? "Merging…"
                                                : ready.length >= 2
                                                    ? `Merge ${ready.length} PDFs`
                                                    : "Merge PDFs"}
                                        </Button>
                                    </div>
                                </div>
                            )}

                            {merging ? (
                                <Progress value={(progress ?? 0) * 100} label="Merge progress" />
                            ) : null}

                            {error ? (
                                <p
                                    role="alert"
                                    className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive-soft p-3 text-sm"
                                >
                                    <AlertCircle
                                        className="size-4 shrink-0 text-destructive"
                                        aria-hidden
                                    />
                                    {error}
                                </p>
                            ) : null}
                        </div>
                    </>
                )}
            </CardBody>
        </Card>
    );
}
