import { useState } from "react";
import { TrendingDown } from "lucide-react";
import {
    Alert,
    Card,
    CardBody,
    SegmentedControl,
    Stat,
    Switch,
    formatBytes,
} from "@online-tools/ui";
import { PdfSourcePicker, usePdfSource } from "~/components/pdf-source";
import { ResultPanel } from "~/components/result-panel";
import { RunBar } from "~/components/run-bar";
import { useJob } from "~/components/use-job";
import { compressByRasterizing, optimizePdf, pdfBlob, sanitizeBaseName } from "~/lib/pdf";

type Mode = "light" | "strong";
type Level = "balanced" | "small" | "smallest";

const levels: Record<Level, { dpi: number; quality: number; label: string; hint: string }> = {
    balanced: { dpi: 150, quality: 0.7, label: "Balanced", hint: "Sharp on screen and in print" },
    small: { dpi: 110, quality: 0.55, label: "Smaller", hint: "Good for email and sharing" },
    smallest: { dpi: 72, quality: 0.4, label: "Smallest", hint: "Screen reading only" },
};

interface Output {
    blob: Blob;
    filename: string;
    before: number;
    after: number;
}

export default function CompressPdf() {
    const job = useJob<Output>();
    const picker = usePdfSource(job.reset);
    const { source } = picker;
    const [mode, setMode] = useState<Mode>("strong");
    const [level, setLevel] = useState<Level>("balanced");
    const [strip, setStrip] = useState(false);

    const run = () =>
        job.run(async (onProgress) => {
            const file = source!.file;
            const bytes =
                mode === "light"
                    ? await optimizePdf(file, strip)
                    : await compressByRasterizing(file, levels[level], onProgress);
            return {
                blob: pdfBlob(bytes),
                filename: `${sanitizeBaseName(file.name)}-compressed.pdf`,
                before: file.size,
                after: bytes.length,
            };
        });

    const result = job.result;
    const saved = result ? Math.round((1 - result.after / result.before) * 100) : 0;

    return (
        <Card>
            <CardBody className="gap-6">
                <PdfSourcePicker state={picker} />

                {source ? (
                    <>
                        <SegmentedControl
                            label="Compression type"
                            value={mode}
                            onChange={(v) => {
                                setMode(v);
                                job.reset();
                            }}
                            options={[
                                { value: "strong", label: "Strong (flatten pages)" },
                                { value: "light", label: "Light (keep text)" },
                            ]}
                        />

                        {mode === "strong" ? (
                            <div className="grid gap-4">
                                <SegmentedControl
                                    label="Quality"
                                    value={level}
                                    onChange={(v) => {
                                        setLevel(v);
                                        job.reset();
                                    }}
                                    options={(Object.keys(levels) as Level[]).map((k) => ({
                                        value: k,
                                        label: levels[k].label,
                                    }))}
                                />
                                <p className="text-sm text-muted-foreground">
                                    {levels[level].hint}.
                                </p>
                                <Alert variant="warning" title="Text becomes an image">
                                    Strong compression turns every page into a picture. The file
                                    shrinks a lot, but text can no longer be selected or searched.
                                </Alert>
                            </div>
                        ) : (
                            <div className="grid gap-4">
                                <Switch
                                    checked={strip}
                                    onCheckedChange={(v) => {
                                        setStrip(v);
                                        job.reset();
                                    }}
                                    label="Also remove title, author and other document info"
                                />
                                <p className="text-sm text-muted-foreground">
                                    Rewrites the file more compactly and keeps text selectable.
                                    Savings are modest, mostly for files with lots of small objects.
                                </p>
                            </div>
                        )}

                        {result && saved > 0 ? (
                            <ResultPanel
                                title={`Reduced by ${saved}%`}
                                details={result.filename}
                                blob={result.blob}
                                filename={result.filename}
                                onReset={picker.clear}
                            >
                                <div className="grid grid-cols-2 gap-3 sm:max-w-sm">
                                    <Stat label="Before" value={formatBytes(result.before)} />
                                    <Stat label="After" value={formatBytes(result.after)} />
                                </div>
                            </ResultPanel>
                        ) : result ? (
                            <Alert variant="info" title="This file couldn’t be made smaller">
                                {mode === "light"
                                    ? "It’s already compact. Try Strong compression for a bigger reduction."
                                    : "It’s already small, so flattening it would make it larger. Try a lower quality level."}
                            </Alert>
                        ) : null}

                        {!(result && saved > 0) ? (
                            <RunBar
                                summary={`Current size: ${formatBytes(source.file.size)}`}
                                label="Compress PDF"
                                icon={<TrendingDown className="size-4" aria-hidden />}
                                onClick={run}
                                running={job.running}
                                progress={job.progress}
                                runningLabel="Compressing…"
                                error={job.error}
                            />
                        ) : null}
                    </>
                ) : null}
            </CardBody>
        </Card>
    );
}
