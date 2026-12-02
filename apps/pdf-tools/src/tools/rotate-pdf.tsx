import { useState } from "react";
import { RotateCcw, RotateCw } from "lucide-react";
import { Card, CardBody, SegmentedControl } from "@online-tools/ui";
import { PageRangeField, useParsedPages } from "~/components/page-range-field";
import { PdfSourcePicker, usePdfSource } from "~/components/pdf-source";
import { ResultPanel } from "~/components/result-panel";
import { RunBar } from "~/components/run-bar";
import { useJob } from "~/components/use-job";
import { pdfBlob, rotatePdf, sanitizeBaseName } from "~/lib/pdf";

type Scope = "all" | "odd" | "even" | "custom";

const angles = [
    { value: "90", label: "90° right" },
    { value: "180", label: "180°" },
    { value: "270", label: "90° left" },
] as const;

export default function RotatePdf() {
    const job = useJob<{ blob: Blob; filename: string }>();
    const picker = usePdfSource(job.reset);
    const { source } = picker;
    const [angle, setAngle] = useState<"90" | "180" | "270">("90");
    const [scope, setScope] = useState<Scope>("all");
    const [range, setRange] = useState("");
    const parsed = useParsedPages(range, source?.pages ?? 0);

    const total = source?.pages ?? 0;
    const selected: number[] | null =
        scope === "custom"
            ? parsed.pages
            : Array.from({ length: total }, (_, i) => i).filter(
                (i) => scope === "all" || (scope === "odd" ? i % 2 === 0 : i % 2 === 1),
            );

    const run = () =>
        job.run(async () => {
            const bytes = await rotatePdf(source!.file, selected!, Number(angle));
            return {
                blob: pdfBlob(bytes),
                filename: `${sanitizeBaseName(source!.file.name)}-rotated.pdf`,
            };
        });

    return (
        <Card>
            <CardBody className="gap-6">
                <PdfSourcePicker state={picker} />

                {source ? (
                    <>
                        <div className="grid gap-6 sm:grid-cols-[1fr_auto]">
                            <div className="grid content-start gap-6">
                                <SegmentedControl
                                    label="Rotation"
                                    value={angle}
                                    onChange={(v) => {
                                        setAngle(v);
                                        job.reset();
                                    }}
                                    options={angles.map((a) => ({ ...a }))}
                                />
                                <SegmentedControl
                                    label="Apply to"
                                    value={scope}
                                    onChange={(v) => {
                                        setScope(v);
                                        job.reset();
                                    }}
                                    options={[
                                        { value: "all", label: "All pages" },
                                        { value: "odd", label: "Odd pages" },
                                        { value: "even", label: "Even pages" },
                                        { value: "custom", label: "Custom" },
                                    ]}
                                />
                                {scope === "custom" ? (
                                    <PageRangeField
                                        value={range}
                                        onChange={(v) => {
                                            setRange(v);
                                            job.reset();
                                        }}
                                        total={source.pages}
                                        parsed={parsed}
                                    />
                                ) : null}
                            </div>

                            <div className="grid justify-items-center content-start gap-2">
                                <div className="grid size-40 place-items-center rounded-xl bg-muted/60">
                                    <img
                                        src={source.thumbnail}
                                        alt="Rotation preview of the first page"
                                        className="max-h-32 max-w-32 border bg-white object-contain shadow-sm transition-transform duration-300"
                                        style={{ transform: `rotate(${angle}deg)` }}
                                    />
                                </div>
                                <p className="flex items-center gap-1 text-xs text-muted-foreground">
                                    {angle === "270" ? (
                                        <RotateCcw className="size-3.5" aria-hidden />
                                    ) : (
                                        <RotateCw className="size-3.5" aria-hidden />
                                    )}
                                    Preview
                                </p>
                            </div>
                        </div>

                        {job.result ? (
                            <ResultPanel
                                title="Your rotated PDF is ready"
                                details={job.result.filename}
                                blob={job.result.blob}
                                filename={job.result.filename}
                                onReset={picker.clear}
                            />
                        ) : (
                            <RunBar
                                summary={
                                    selected && selected.length > 0
                                        ? `${selected.length} of ${source.pages} pages will be rotated`
                                        : "Select the pages to rotate"
                                }
                                label="Rotate PDF"
                                icon={<RotateCw className="size-4" aria-hidden />}
                                onClick={run}
                                disabled={!selected || selected.length === 0}
                                running={job.running}
                                runningLabel="Rotating…"
                                error={job.error}
                            />
                        )}
                    </>
                ) : null}
            </CardBody>
        </Card>
    );
}
