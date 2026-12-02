import { useEffect, useMemo, useState } from "react";
import {
    ArrowLeftRight,
    Layers,
    Loader2,
    RotateCcw,
    RotateCw,
    Trash2,
    Undo2,
    X,
} from "lucide-react";
import { Button, Card, CardBody } from "@online-tools/ui";
import { PdfSourcePicker, usePdfSource } from "~/components/pdf-source";
import { ResultPanel } from "~/components/result-panel";
import { RunBar } from "~/components/run-bar";
import { MoveButtons, OverlayButton, SortableGrid, moveItem } from "~/components/sortable-grid";
import { useJob } from "~/components/use-job";
import { organizePdf, pdfBlob, renderThumbnails, sanitizeBaseName } from "~/lib/pdf";

interface PageCard {
    id: string;
    /** Zero-based page index in the source document. */
    index: number;
    rotation: number;
    thumbnail?: string;
}

const originalOrder = (count: number): PageCard[] =>
    Array.from({ length: count }, (_, index) => ({ id: `p${index}`, index, rotation: 0 }));

export default function OrganizePdf() {
    const job = useJob<{ blob: Blob; filename: string; pages: number }>();
    const [pages, setPages] = useState<PageCard[]>([]);
    const [thumbnails, setThumbnails] = useState<Record<number, string>>({});
    const picker = usePdfSource(job.reset);
    const { source } = picker;

    // Start from the document's own order whenever a new file is loaded.
    useEffect(() => {
        if (!source) {
            setPages([]);
            setThumbnails({});
            return;
        }
        setPages(originalOrder(source.pages));
        setThumbnails({ 0: source.thumbnail });
        const controller = new AbortController();
        renderThumbnails(
            source.file,
            200,
            (index, url) => setThumbnails((prev) => ({ ...prev, [index]: url })),
            controller.signal,
        ).catch((e) => console.error("thumbnail render failed", e));
        return () => controller.abort();
    }, [source]);

    const edit = (next: PageCard[]) => {
        job.reset();
        setPages(next);
    };

    const move = (from: number, to: number) => edit(moveItem(pages, from, to));
    const rotate = (id: string, delta: number) =>
        edit(
            pages.map((p) =>
                p.id === id ? { ...p, rotation: (p.rotation + delta + 360) % 360 } : p,
            ),
        );
    const remove = (id: string) => edit(pages.filter((p) => p.id !== id));

    const removed = (source?.pages ?? 0) - pages.length;
    const changed = useMemo(
        () => removed > 0 || pages.some((p, i) => p.index !== i || p.rotation !== 0),
        [pages, removed],
    );

    const run = () =>
        job.run(async () => {
            const bytes = await organizePdf(
                source!.file,
                pages.map((p) => ({ index: p.index, rotation: p.rotation })),
            );
            return {
                blob: pdfBlob(bytes),
                filename: `${sanitizeBaseName(source!.file.name)}-organized.pdf`,
                pages: pages.length,
            };
        });

    return (
        <Card>
            <CardBody className="gap-6">
                <PdfSourcePicker state={picker} />

                {source ? (
                    <>
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <p className="text-sm text-muted-foreground">
                                Drag pages to reorder. Use the buttons on each page to rotate or
                                delete it.
                            </p>
                            <div className="flex flex-wrap gap-2">
                                <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => edit([...pages].reverse())}
                                    disabled={pages.length < 2}
                                >
                                    <ArrowLeftRight className="size-4" aria-hidden /> Reverse
                                </Button>
                                <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() =>
                                        edit(
                                            pages.map((p) => ({
                                                ...p,
                                                rotation: (p.rotation + 90) % 360,
                                            })),
                                        )
                                    }
                                    disabled={pages.length === 0}
                                >
                                    <RotateCw className="size-4" aria-hidden /> Rotate all
                                </Button>
                                <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => edit(originalOrder(source.pages))}
                                    disabled={!changed}
                                >
                                    <Undo2 className="size-4" aria-hidden /> Reset
                                </Button>
                            </div>
                        </div>

                        <SortableGrid
                            items={pages}
                            onMove={move}
                            className="grid-cols-2 sm:grid-cols-3 lg:grid-cols-5"
                            renderItem={(page, i) => (
                                <>
                                    <div className="relative grid aspect-square place-items-center overflow-hidden bg-muted p-3">
                                        {thumbnails[page.index] ? (
                                            <img
                                                src={thumbnails[page.index]}
                                                alt={`Page ${page.index + 1}`}
                                                draggable={false}
                                                className="max-h-full max-w-full border bg-white object-contain shadow-sm transition-transform duration-200"
                                                style={{ transform: `rotate(${page.rotation}deg)` }}
                                            />
                                        ) : (
                                            <Loader2
                                                className="size-5 animate-spin text-muted-foreground"
                                                aria-label="Rendering page"
                                            />
                                        )}
                                        <span className="absolute top-2 left-2 grid min-w-6 place-items-center rounded-full bg-foreground/85 px-1.5 py-0.5 text-xs font-semibold text-background tabular-nums">
                                            {i + 1}
                                        </span>
                                        <OverlayButton
                                            label={`Delete page ${page.index + 1}`}
                                            danger
                                            className="absolute top-2 right-2"
                                            onClick={() => remove(page.id)}
                                        >
                                            <X className="size-4" aria-hidden />
                                        </OverlayButton>
                                    </div>
                                    <div className="flex items-center justify-between gap-1 p-2">
                                        <div className="flex gap-1">
                                            <OverlayButton
                                                label={`Rotate page ${page.index + 1} left`}
                                                onClick={() => rotate(page.id, -90)}
                                            >
                                                <RotateCcw className="size-3.5" aria-hidden />
                                            </OverlayButton>
                                            <OverlayButton
                                                label={`Rotate page ${page.index + 1} right`}
                                                onClick={() => rotate(page.id, 90)}
                                            >
                                                <RotateCw className="size-3.5" aria-hidden />
                                            </OverlayButton>
                                        </div>
                                        <MoveButtons
                                            index={i}
                                            count={pages.length}
                                            label={`page ${page.index + 1}`}
                                            onMove={move}
                                        />
                                    </div>
                                </>
                            )}
                        />

                        {pages.length === 0 ? (
                            <p className="rounded-xl border border-dashed py-10 text-center text-muted-foreground">
                                <Trash2 className="mx-auto mb-2 size-5" aria-hidden />
                                Every page was deleted. Use Reset to bring them back.
                            </p>
                        ) : null}

                        {job.result ? (
                            <ResultPanel
                                title="Your organized PDF is ready"
                                details={`${job.result.filename} · ${job.result.pages} ${job.result.pages === 1 ? "page" : "pages"}`}
                                blob={job.result.blob}
                                filename={job.result.filename}
                                onReset={picker.clear}
                            />
                        ) : (
                            <RunBar
                                summary={
                                    changed
                                        ? `${pages.length} of ${source.pages} pages${removed > 0 ? ` · ${removed} deleted` : ""}`
                                        : "No changes yet"
                                }
                                label="Save PDF"
                                icon={<Layers className="size-4" aria-hidden />}
                                onClick={run}
                                disabled={pages.length === 0}
                                running={job.running}
                                runningLabel="Saving…"
                                error={job.error}
                            />
                        )}
                    </>
                ) : null}
            </CardBody>
        </Card>
    );
}
