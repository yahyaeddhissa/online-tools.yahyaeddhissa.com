import { useEffect, useState } from "react";
import { Images } from "lucide-react";
import { Card, CardBody, Slider, SegmentedControl, formatBytes } from "@online-tools/ui";
import { PageRangeField, useParsedPages } from "~/components/page-range-field";
import { PdfSourcePicker, usePdfSource } from "~/components/pdf-source";
import { ResultPanel } from "~/components/result-panel";
import { RunBar } from "~/components/run-bar";
import { useJob } from "~/components/use-job";
import { canvasToBlob, openPdf, sanitizeBaseName, yieldToUi, zipBlob } from "~/lib/pdf";

type Format = "png" | "jpeg" | "webp";

const formats: Record<Format, { mime: string; ext: string; lossy: boolean }> = {
    png: { mime: "image/png", ext: "png", lossy: false },
    jpeg: { mime: "image/jpeg", ext: "jpg", lossy: true },
    webp: { mime: "image/webp", ext: "webp", lossy: true },
};

/** Longest canvas side most browsers can handle reliably. */
const MAX_SIDE = 8192;

interface Output {
    blob: Blob;
    filename: string;
    count: number;
    previews: string[];
}

export default function PdfToImages() {
    const job = useJob<Output>();
    const picker = usePdfSource(job.reset);
    const { source } = picker;
    const [format, setFormat] = useState<Format>("png");
    const [dpi, setDpi] = useState<72 | 144 | 216 | 300>(144);
    const [quality, setQuality] = useState(0.9);
    const [range, setRange] = useState("");
    const parsed = useParsedPages(range, source?.pages ?? 0, true);

    // Preview URLs are owned by the result; free them when it is replaced.
    const previews = job.result?.previews;
    useEffect(() => () => previews?.forEach((u) => URL.revokeObjectURL(u)), [previews]);

    const count = parsed.pages?.length ?? 0;

    const run = () =>
        job.run(async (onProgress) => {
            const { mime, ext, lossy } = formats[format];
            const pagesToRender = parsed.pages!;
            const base = sanitizeBaseName(source!.file.name);
            const session = await openPdf(source!.file);
            try {
                const files: { name: string; blob: Blob }[] = [];
                const pad = String(source!.pages).length;
                for (const [i, index] of pagesToRender.entries()) {
                    const probe = await session.renderPage(index, 0.1);
                    const longest = Math.max(probe.width, probe.height);
                    const scale = Math.min(dpi / 72, MAX_SIDE / longest);
                    const { canvas } = await session.renderPage(index, scale);
                    const blob = await canvasToBlob(canvas, mime, lossy ? quality : undefined);
                    files.push({
                        name: `${base}-page-${String(index + 1).padStart(pad, "0")}.${ext}`,
                        blob,
                    });
                    canvas.width = canvas.height = 0;
                    onProgress((i + 1) / pagesToRender.length);
                    await yieldToUi();
                }
                const previewUrls = files.slice(0, 8).map((f) => URL.createObjectURL(f.blob));
                if (files.length === 1) {
                    return {
                        blob: files[0]!.blob,
                        filename: files[0]!.name,
                        count: 1,
                        previews: previewUrls,
                    };
                }
                const entries: Record<string, Uint8Array> = {};
                for (const f of files) entries[f.name] = new Uint8Array(await f.blob.arrayBuffer());
                return {
                    blob: zipBlob(entries),
                    filename: `${base}-images.zip`,
                    count: files.length,
                    previews: previewUrls,
                };
            } finally {
                await session.destroy();
            }
        });

    return (
        <Card>
            <CardBody className="gap-6">
                <PdfSourcePicker state={picker} />

                {source ? (
                    <>
                        <div className="grid gap-6 sm:grid-cols-2">
                            <SegmentedControl
                                label="Image format"
                                value={format}
                                onChange={(v) => {
                                    setFormat(v);
                                    job.reset();
                                }}
                                options={[
                                    { value: "png", label: "PNG" },
                                    { value: "jpeg", label: "JPG" },
                                    { value: "webp", label: "WebP" },
                                ]}
                            />
                            <SegmentedControl
                                label="Resolution"
                                value={String(dpi) as "72" | "144" | "216" | "300"}
                                onChange={(v) => {
                                    setDpi(Number(v) as 72 | 144 | 216 | 300);
                                    job.reset();
                                }}
                                options={[
                                    { value: "72", label: "Draft 72" },
                                    { value: "144", label: "Standard 144" },
                                    { value: "216", label: "High 216" },
                                    { value: "300", label: "Print 300" },
                                ]}
                            />
                            {formats[format].lossy ? (
                                <Slider
                                    label="Quality"
                                    min={0.3}
                                    max={1}
                                    step={0.05}
                                    value={quality}
                                    onChange={(v) => {
                                        setQuality(v);
                                        job.reset();
                                    }}
                                    format={(v) => `${Math.round(v * 100)}%`}
                                />
                            ) : null}
                        </div>

                        <PageRangeField
                            label="Pages (optional)"
                            value={range}
                            onChange={(v) => {
                                setRange(v);
                                job.reset();
                            }}
                            total={source.pages}
                            parsed={parsed}
                            optionalHint={`Leave empty to convert all ${source.pages} pages.`}
                        />

                        {job.result ? (
                            <ResultPanel
                                title={
                                    job.result.count === 1
                                        ? "Your image is ready"
                                        : `${job.result.count} images are ready`
                                }
                                details={`${job.result.filename} · ${formatBytes(job.result.blob.size)}`}
                                blob={job.result.blob}
                                filename={job.result.filename}
                                onReset={picker.clear}
                            >
                                <ul
                                    className="flex gap-2 overflow-x-auto pb-1"
                                    aria-label="Previews"
                                >
                                    {job.result.previews.map((url, i) => (
                                        <li key={url} className="shrink-0">
                                            <img
                                                src={url}
                                                alt={`Preview ${i + 1}`}
                                                className="h-28 rounded-md border bg-white object-contain"
                                            />
                                        </li>
                                    ))}
                                </ul>
                            </ResultPanel>
                        ) : (
                            <RunBar
                                summary={
                                    parsed.pages
                                        ? `${count} ${count === 1 ? "image" : "images"}${count > 1 ? " in a ZIP" : ""}`
                                        : "Fix the page range to continue"
                                }
                                label="Convert to images"
                                icon={<Images className="size-4" aria-hidden />}
                                onClick={run}
                                disabled={!parsed.pages}
                                running={job.running}
                                progress={job.progress}
                                runningLabel="Converting…"
                                error={job.error}
                            />
                        )}
                    </>
                ) : null}
            </CardBody>
        </Card>
    );
}
