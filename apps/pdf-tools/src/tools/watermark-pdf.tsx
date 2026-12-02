import { useState } from "react";
import { Stamp } from "lucide-react";
import { Card, CardBody, Field, Input, SegmentedControl, Slider } from "@online-tools/ui";
import { ColorField } from "~/components/color-field";
import { PagePreview } from "~/components/page-preview";
import { PageRangeField, useParsedPages } from "~/components/page-range-field";
import { PdfSourcePicker, usePdfSource } from "~/components/pdf-source";
import { ResultPanel } from "~/components/result-panel";
import { RunBar } from "~/components/run-bar";
import { useJob } from "~/components/use-job";
import { addWatermark, pdfBlob, sanitizeBaseName } from "~/lib/pdf";

export default function WatermarkPdf() {
    const job = useJob<{ blob: Blob; filename: string }>();
    const picker = usePdfSource(job.reset);
    const { source } = picker;
    const [text, setText] = useState("CONFIDENTIAL");
    const [fontSize, setFontSize] = useState(64);
    const [opacity, setOpacity] = useState(0.25);
    const [angle, setAngle] = useState(45);
    const [color, setColor] = useState("#d92d20");
    const [layout, setLayout] = useState<"center" | "tile">("center");
    const [range, setRange] = useState("");
    const parsed = useParsedPages(range, source?.pages ?? 0, true);

    const change =
        <T,>(set: (v: T) => void) =>
            (v: T) => {
                set(v);
                job.reset();
            };

    const run = () =>
        job.run(async () => {
            const bytes = await addWatermark(source!.file, {
                text: text.trim(),
                fontSize,
                opacity,
                angle,
                color,
                layout,
                pages: parsed.pages!,
            });
            return {
                blob: pdfBlob(bytes),
                filename: `${sanitizeBaseName(source!.file.name)}-watermarked.pdf`,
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
                                    overlay={(scale) => {
                                        const style = {
                                            fontSize: fontSize * scale,
                                            color,
                                            opacity,
                                            fontFamily: "Helvetica, Arial, sans-serif",
                                            transform: `rotate(${-angle}deg)`,
                                        };
                                        return layout === "center" ? (
                                            <div className="pointer-events-none absolute inset-0 grid place-items-center overflow-hidden">
                                                <span
                                                    className="font-bold whitespace-nowrap"
                                                    style={style}
                                                >
                                                    {text}
                                                </span>
                                            </div>
                                        ) : (
                                            <div
                                                className="pointer-events-none absolute -inset-1/2 flex flex-wrap content-center justify-center gap-x-[1.6em] gap-y-[2.4em] overflow-hidden"
                                                style={{
                                                    ...style,
                                                    transform: `rotate(${-angle}deg)`,
                                                }}
                                                aria-hidden
                                            >
                                                {Array.from({ length: 40 }, (_, i) => (
                                                    <span
                                                        key={i}
                                                        className="font-bold whitespace-nowrap"
                                                    >
                                                        {text}
                                                    </span>
                                                ))}
                                            </div>
                                        );
                                    }}
                                />
                                <p className="text-xs text-muted-foreground">Live preview</p>
                            </div>

                            <div className="grid content-start gap-5">
                                <Field
                                    label="Watermark text"
                                    hint="Latin letters, digits and punctuation."
                                >
                                    {(id) => (
                                        <Input
                                            id={id}
                                            value={text}
                                            onChange={(e) => change(setText)(e.target.value)}
                                            maxLength={80}
                                            autoComplete="off"
                                        />
                                    )}
                                </Field>

                                <SegmentedControl
                                    label="Layout"
                                    value={layout}
                                    onChange={change(setLayout)}
                                    options={[
                                        { value: "center", label: "Single, centered" },
                                        { value: "tile", label: "Repeated pattern" },
                                    ]}
                                />

                                <div className="grid gap-5 sm:grid-cols-2">
                                    <Slider
                                        label="Size"
                                        min={16}
                                        max={160}
                                        value={fontSize}
                                        onChange={change(setFontSize)}
                                        format={(v) => `${v} pt`}
                                    />
                                    <Slider
                                        label="Opacity"
                                        min={0.05}
                                        max={1}
                                        step={0.05}
                                        value={opacity}
                                        onChange={change(setOpacity)}
                                        format={(v) => `${Math.round(v * 100)}%`}
                                    />
                                    <Slider
                                        label="Angle"
                                        min={-90}
                                        max={90}
                                        value={angle}
                                        onChange={change(setAngle)}
                                        format={(v) => `${v}°`}
                                    />
                                    <ColorField
                                        label="Color"
                                        value={color}
                                        onChange={change(setColor)}
                                    />
                                </div>

                                <PageRangeField
                                    label="Pages (optional)"
                                    value={range}
                                    onChange={change(setRange)}
                                    total={source.pages}
                                    parsed={parsed}
                                    optionalHint="Leave empty to watermark every page."
                                />
                            </div>
                        </div>

                        {job.result ? (
                            <ResultPanel
                                title="Your watermarked PDF is ready"
                                details={job.result.filename}
                                blob={job.result.blob}
                                filename={job.result.filename}
                                onReset={picker.clear}
                            />
                        ) : (
                            <RunBar
                                summary={
                                    parsed.pages
                                        ? `${parsed.pages.length} ${parsed.pages.length === 1 ? "page" : "pages"} will be watermarked`
                                        : "Fix the page range to continue"
                                }
                                label="Add watermark"
                                icon={<Stamp className="size-4" aria-hidden />}
                                onClick={run}
                                disabled={!parsed.pages || !text.trim()}
                                running={job.running}
                                runningLabel="Stamping…"
                                error={job.error}
                            />
                        )}
                    </>
                ) : null}
            </CardBody>
        </Card>
    );
}
