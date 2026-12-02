import { useState } from "react";
import { Hash } from "lucide-react";
import { Card, CardBody, Field, Input, Slider, Switch, cn } from "@online-tools/ui";
import { ColorField } from "~/components/color-field";
import { PagePreview } from "~/components/page-preview";
import { PageRangeField, useParsedPages } from "~/components/page-range-field";
import { PdfSourcePicker, usePdfSource } from "~/components/pdf-source";
import { ResultPanel } from "~/components/result-panel";
import { RunBar } from "~/components/run-bar";
import { useJob } from "~/components/use-job";
import {
    addPageNumbers,
    formatPageLabel,
    pdfBlob,
    sanitizeBaseName,
    type PagePosition,
} from "~/lib/pdf";

const positions: { value: PagePosition; label: string; className: string }[] = [
    { value: "top-left", label: "Top left", className: "top-0 left-0" },
    { value: "top-center", label: "Top center", className: "top-0 left-1/3" },
    { value: "top-right", label: "Top right", className: "top-0 left-2/3" },
    { value: "bottom-left", label: "Bottom left", className: "bottom-0 left-0" },
    { value: "bottom-center", label: "Bottom center", className: "bottom-0 left-1/3" },
    { value: "bottom-right", label: "Bottom right", className: "bottom-0 left-2/3" },
];

const presets = ["{n}", "Page {n}", "Page {n} of {total}", "{n} / {total}", "- {n} -"];

export default function AddPageNumbers() {
    const job = useJob<{ blob: Blob; filename: string; count: number }>();
    const picker = usePdfSource(job.reset);
    const { source } = picker;
    const [position, setPosition] = useState<PagePosition>("bottom-center");
    const [format, setFormat] = useState("Page {n} of {total}");
    const [startAt, setStartAt] = useState(1);
    const [fontSize, setFontSize] = useState(12);
    const [margin, setMargin] = useState(28);
    const [color, setColor] = useState("#333333");
    const [range, setRange] = useState("");
    const [skipFirst, setSkipFirst] = useState(false);
    const parsed = useParsedPages(range, source?.pages ?? 0, true);

    const targets = parsed.pages ? parsed.pages.filter((i) => !(skipFirst && i === 0)) : null;
    const first = Math.max(1, Math.floor(startAt) || 1);
    const last = first + (targets?.length ?? 1) - 1;

    const change =
        <T,>(set: (v: T) => void) =>
            (v: T) => {
                set(v);
                job.reset();
            };

    const run = () =>
        job.run(async () => {
            const bytes = await addPageNumbers(source!.file, {
                position,
                format,
                startAt: first,
                fontSize,
                margin,
                color,
                pages: targets!,
            });
            return {
                blob: pdfBlob(bytes),
                filename: `${sanitizeBaseName(source!.file.name)}-numbered.pdf`,
                count: targets!.length,
            };
        });

    return (
        <Card>
            <CardBody className="gap-6">
                <PdfSourcePicker state={picker} />

                {source ? (
                    <>
                        <div className="grid gap-8 lg:grid-cols-[auto_1fr]">
                            <div className="grid justify-items-center content-start gap-2">
                                <PagePreview
                                    source={source}
                                    overlay={(scale) => (
                                        <>
                                            <div
                                                role="radiogroup"
                                                aria-label="Number position"
                                                className="absolute inset-0"
                                            >
                                                {positions.map((p) => (
                                                    <button
                                                        key={p.value}
                                                        type="button"
                                                        role="radio"
                                                        aria-checked={position === p.value}
                                                        aria-label={p.label}
                                                        title={p.label}
                                                        onClick={() => change(setPosition)(p.value)}
                                                        className={cn(
                                                            "absolute h-[14%] w-1/3 cursor-pointer border border-dashed border-transparent hover:border-primary/60 hover:bg-primary/10 focus-visible:border-primary",
                                                            p.className,
                                                            position === p.value &&
                                                            "border-primary/50 bg-primary/10",
                                                        )}
                                                    />
                                                ))}
                                            </div>
                                            <span
                                                aria-hidden
                                                className="pointer-events-none absolute leading-none whitespace-nowrap"
                                                style={{
                                                    fontSize: fontSize * scale,
                                                    color,
                                                    fontFamily: "Helvetica, Arial, sans-serif",
                                                    [position.startsWith("top") ? "top" : "bottom"]:
                                                        margin * scale,
                                                    ...(position.endsWith("left")
                                                        ? { left: margin * scale }
                                                        : position.endsWith("right")
                                                            ? { right: margin * scale }
                                                            : {
                                                                left: "50%",
                                                                transform: "translateX(-50%)",
                                                            }),
                                                }}
                                            >
                                                {formatPageLabel(format, first, last)}
                                            </span>
                                        </>
                                    )}
                                />
                                <p className="text-xs text-muted-foreground">
                                    Click the page to choose where numbers go
                                </p>
                            </div>

                            <div className="grid content-start gap-5">
                                <Field
                                    label="Format"
                                    hint="Use {n} for the page number and {total} for the last number."
                                >
                                    {(id) => (
                                        <div className="grid gap-2">
                                            <Input
                                                id={id}
                                                value={format}
                                                onChange={(e) => change(setFormat)(e.target.value)}
                                                autoComplete="off"
                                                className="font-mono"
                                            />
                                            <div className="flex flex-wrap gap-1.5">
                                                {presets.map((preset) => (
                                                    <button
                                                        key={preset}
                                                        type="button"
                                                        aria-pressed={format === preset}
                                                        onClick={() => change(setFormat)(preset)}
                                                        className="cursor-pointer rounded-full border px-2.5 py-1 font-mono text-xs text-muted-foreground transition-colors hover:text-foreground aria-pressed:border-primary aria-pressed:bg-primary-soft aria-pressed:text-primary"
                                                    >
                                                        {preset}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </Field>

                                <div className="grid gap-5 sm:grid-cols-2">
                                    <Field label="Start numbering at">
                                        {(id) => (
                                            <Input
                                                id={id}
                                                type="number"
                                                min={1}
                                                value={startAt}
                                                onChange={(e) =>
                                                    change(setStartAt)(Number(e.target.value))
                                                }
                                            />
                                        )}
                                    </Field>
                                    <ColorField
                                        label="Color"
                                        value={color}
                                        onChange={change(setColor)}
                                    />
                                    <Slider
                                        label="Font size"
                                        min={8}
                                        max={32}
                                        value={fontSize}
                                        onChange={change(setFontSize)}
                                        format={(v) => `${v} pt`}
                                    />
                                    <Slider
                                        label="Distance from edge"
                                        min={12}
                                        max={96}
                                        value={margin}
                                        onChange={change(setMargin)}
                                        format={(v) => `${v} pt`}
                                    />
                                </div>

                                <PageRangeField
                                    label="Pages (optional)"
                                    value={range}
                                    onChange={change(setRange)}
                                    total={source.pages}
                                    parsed={parsed}
                                    optionalHint="Leave empty to number every page."
                                />
                                <Switch
                                    checked={skipFirst}
                                    onCheckedChange={change(setSkipFirst)}
                                    label="Skip the first page (cover)"
                                />
                            </div>
                        </div>

                        {job.result ? (
                            <ResultPanel
                                title="Your numbered PDF is ready"
                                details={`${job.result.filename} · ${job.result.count} pages numbered`}
                                blob={job.result.blob}
                                filename={job.result.filename}
                                onReset={picker.clear}
                            />
                        ) : (
                            <RunBar
                                summary={
                                    targets && targets.length > 0
                                        ? `${targets.length} ${targets.length === 1 ? "page" : "pages"} will be numbered`
                                        : "No pages selected"
                                }
                                label="Add page numbers"
                                icon={<Hash className="size-4" aria-hidden />}
                                onClick={run}
                                disabled={!targets || targets.length === 0 || !format.trim()}
                                running={job.running}
                                runningLabel="Numbering…"
                                error={job.error}
                            />
                        )}
                    </>
                ) : null}
            </CardBody>
        </Card>
    );
}
