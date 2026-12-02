import { useEffect, useRef, useState } from "react";
import { ArrowDownAZ, FileImage, ImagePlus, Trash2, X } from "lucide-react";
import {
    Button,
    Card,
    CardBody,
    FileDropzone,
    Field,
    Input,
    SegmentedControl,
    formatBytes,
} from "@online-tools/ui";
import { ResultPanel } from "~/components/result-panel";
import { RunBar } from "~/components/run-bar";
import { MoveButtons, OverlayButton, SortableGrid, moveItem } from "~/components/sortable-grid";
import { useJob } from "~/components/use-job";
import {
    buildImagePdf,
    pdfBlob,
    prepareImage,
    toPdfFilename,
    type PageSizeOption,
    type PreparedImage,
} from "~/lib/pdf";

interface ImageItem {
    id: string;
    file: File;
    url: string;
}

const ACCEPT = "image/*,.jpg,.jpeg,.png,.webp,.gif,.bmp,.avif";

const margins = { none: 0, small: 18, large: 36 } as const;
type MarginKey = keyof typeof margins;

export default function ImagesToPdf() {
    const job = useJob<{ blob: Blob; filename: string; pages: number }>();
    const [items, setItems] = useState<ImageItem[]>([]);
    const [name, setName] = useState("images");
    const [pageSize, setPageSize] = useState<PageSizeOption>("a4");
    const [orientation, setOrientation] = useState<"auto" | "portrait" | "landscape">("auto");
    const [margin, setMargin] = useState<MarginKey>("small");

    // Revoke object URLs when the component unmounts.
    const urls = useRef<string[]>([]);
    useEffect(() => () => urls.current.forEach((u) => URL.revokeObjectURL(u)), []);

    const update = (next: ImageItem[]) => {
        job.reset();
        setItems(next);
    };

    const add = (files: File[]) => {
        const fresh = files.map((file) => {
            const url = URL.createObjectURL(file);
            urls.current.push(url);
            return { id: crypto.randomUUID(), file, url };
        });
        update([...items, ...fresh]);
    };

    const remove = (id: string) => {
        const item = items.find((i) => i.id === id);
        if (item) URL.revokeObjectURL(item.url);
        update(items.filter((i) => i.id !== id));
    };

    const clear = () => {
        items.forEach((i) => URL.revokeObjectURL(i.url));
        urls.current = [];
        update([]);
    };

    const move = (from: number, to: number) => update(moveItem(items, from, to));
    const totalSize = items.reduce((sum, i) => sum + i.file.size, 0);

    const run = () =>
        job.run(async (onProgress) => {
            const prepared: PreparedImage[] = [];
            for (const [i, item] of items.entries()) {
                try {
                    prepared.push(await prepareImage(item.file));
                } catch (e) {
                    throw new Error(
                        `${item.file.name}: ${e instanceof Error ? e.message : "could not be read"}`,
                    );
                }
                onProgress((i + 1) / items.length);
                await new Promise((r) => setTimeout(r));
            }
            const bytes = await buildImagePdf(prepared, {
                pageSize,
                orientation,
                margin: margins[margin],
            });
            return {
                blob: pdfBlob(bytes),
                filename: toPdfFilename(name, "images"),
                pages: prepared.length,
            };
        });

    return (
        <Card>
            <CardBody className="gap-6">
                {items.length === 0 ? (
                    <FileDropzone
                        multiple
                        accept={ACCEPT}
                        onFiles={add}
                        icon={<FileImage className="size-10" aria-hidden />}
                        title="Drop images here, or click to browse"
                        description="JPG, PNG, WebP, GIF, BMP or AVIF. Each image becomes a page."
                    />
                ) : (
                    <>
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h2 className="font-semibold">
                                    {items.length} {items.length === 1 ? "image" : "images"}
                                </h2>
                                <p className="text-sm text-muted-foreground">
                                    Drag to reorder. Pages follow this order.
                                </p>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                <Button
                                    size="sm"
                                    variant="outline"
                                    disabled={items.length < 2}
                                    onClick={() =>
                                        update(
                                            [...items].sort((a, b) =>
                                                a.file.name.localeCompare(b.file.name, undefined, {
                                                    numeric: true,
                                                }),
                                            ),
                                        )
                                    }
                                >
                                    <ArrowDownAZ className="size-4" aria-hidden /> Sort by name
                                </Button>
                                <Button size="sm" variant="ghost" onClick={clear}>
                                    <Trash2 className="size-4" aria-hidden /> Clear all
                                </Button>
                            </div>
                        </div>

                        <SortableGrid
                            items={items}
                            onMove={move}
                            className="grid-cols-2 sm:grid-cols-3 lg:grid-cols-5"
                            renderItem={(item, i) => (
                                <>
                                    <div className="relative grid aspect-square place-items-center bg-muted p-2">
                                        <img
                                            src={item.url}
                                            alt={item.file.name}
                                            draggable={false}
                                            className="max-h-full max-w-full object-contain"
                                        />
                                        <span className="absolute top-2 left-2 grid size-6 place-items-center rounded-full bg-foreground/85 text-xs font-semibold text-background tabular-nums">
                                            {i + 1}
                                        </span>
                                        <OverlayButton
                                            label={`Remove ${item.file.name}`}
                                            danger
                                            className="absolute top-2 right-2"
                                            onClick={() => remove(item.id)}
                                        >
                                            <X className="size-4" aria-hidden />
                                        </OverlayButton>
                                    </div>
                                    <div className="grid gap-2 p-2.5">
                                        <div className="min-w-0">
                                            <p
                                                className="truncate text-xs font-medium"
                                                title={item.file.name}
                                            >
                                                {item.file.name}
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                {formatBytes(item.file.size)}
                                            </p>
                                        </div>
                                        <MoveButtons
                                            index={i}
                                            count={items.length}
                                            label={item.file.name}
                                            onMove={move}
                                        />
                                    </div>
                                </>
                            )}
                        />

                        <FileDropzone
                            multiple
                            compact
                            accept={ACCEPT}
                            onFiles={add}
                            icon={<ImagePlus className="size-6" aria-hidden />}
                            title="Add more images"
                            description="Drop files here or click to browse"
                        />

                        <div className="grid gap-6 rounded-xl bg-muted/40 p-4 sm:grid-cols-2">
                            <SegmentedControl
                                label="Page size"
                                value={pageSize}
                                onChange={(v) => {
                                    setPageSize(v);
                                    job.reset();
                                }}
                                options={[
                                    { value: "a4", label: "A4" },
                                    { value: "letter", label: "US Letter" },
                                    { value: "fit", label: "Fit to image" },
                                ]}
                            />
                            {pageSize !== "fit" ? (
                                <SegmentedControl
                                    label="Orientation"
                                    value={orientation}
                                    onChange={(v) => {
                                        setOrientation(v);
                                        job.reset();
                                    }}
                                    options={[
                                        { value: "auto", label: "Auto" },
                                        { value: "portrait", label: "Portrait" },
                                        { value: "landscape", label: "Landscape" },
                                    ]}
                                />
                            ) : null}
                            <SegmentedControl
                                label="Margin"
                                value={margin}
                                onChange={(v) => {
                                    setMargin(v);
                                    job.reset();
                                }}
                                options={[
                                    { value: "none", label: "None" },
                                    { value: "small", label: "Small" },
                                    { value: "large", label: "Large" },
                                ]}
                            />
                            <Field label="File name">
                                {(id) => (
                                    <div className="relative">
                                        <Input
                                            id={id}
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            placeholder="images"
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

                        {job.result ? (
                            <ResultPanel
                                title="Your PDF is ready"
                                details={`${job.result.filename} · ${job.result.pages} ${job.result.pages === 1 ? "page" : "pages"} · ${formatBytes(job.result.blob.size)}`}
                                blob={job.result.blob}
                                filename={job.result.filename}
                                onReset={clear}
                            />
                        ) : (
                            <RunBar
                                summary={`${items.length} ${items.length === 1 ? "image" : "images"} · ${formatBytes(totalSize)}`}
                                label="Create PDF"
                                icon={<FileImage className="size-4" aria-hidden />}
                                onClick={run}
                                running={job.running}
                                progress={job.progress}
                                runningLabel="Creating…"
                                error={job.error}
                            />
                        )}
                    </>
                )}
            </CardBody>
        </Card>
    );
}
