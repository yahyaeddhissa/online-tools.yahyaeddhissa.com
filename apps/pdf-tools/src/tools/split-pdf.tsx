import { useMemo, useState } from "react";
import { Scissors } from "lucide-react";
import { Card, CardBody, Field, Input, SegmentedControl } from "@online-tools/ui";
import { PdfSourcePicker, usePdfSource } from "~/components/pdf-source";
import { ResultPanel } from "~/components/result-panel";
import { RunBar } from "~/components/run-bar";
import { useJob } from "~/components/use-job";
import {
    describePages,
    parseRangeGroups,
    pdfBlob,
    sanitizeBaseName,
    splitPdf,
    zipBlob,
} from "~/lib/pdf";

type Mode = "ranges" | "every" | "each";

interface Output {
    blob: Blob;
    filename: string;
    parts: number;
}

export default function SplitPdf() {
    const job = useJob<Output>();
    const picker = usePdfSource(job.reset);
    const { source } = picker;
    const [mode, setMode] = useState<Mode>("ranges");
    const [ranges, setRanges] = useState("");
    const [every, setEvery] = useState(1);

    const plan = useMemo(() => {
        if (!source) return { groups: [] as number[][], error: "" };
        const total = source.pages;
        try {
            if (mode === "each") {
                return { groups: Array.from({ length: total }, (_, i) => [i]), error: "" };
            }
            if (mode === "every") {
                const n = Math.max(1, Math.floor(every) || 1);
                const groups: number[][] = [];
                for (let start = 0; start < total; start += n) {
                    groups.push(
                        Array.from({ length: Math.min(n, total - start) }, (_, i) => start + i),
                    );
                }
                return { groups, error: "" };
            }
            if (!ranges.trim()) return { groups: [], error: "" };
            return { groups: parseRangeGroups(ranges, total), error: "" };
        } catch (e) {
            return { groups: [], error: e instanceof Error ? e.message : "Invalid range" };
        }
    }, [source, mode, ranges, every]);

    const base = source ? sanitizeBaseName(source.file.name) : "document";

    const run = () =>
        job.run(async (onProgress) => {
            const parts = await splitPdf(source!.file, plan.groups, onProgress);
            if (parts.length === 1) {
                return { blob: pdfBlob(parts[0]!), filename: `${base}-split.pdf`, parts: 1 };
            }
            const pad = String(parts.length).length;
            const entries = Object.fromEntries(
                parts.map((bytes, i) => [`${base}-${String(i + 1).padStart(pad, "0")}.pdf`, bytes]),
            );
            return { blob: zipBlob(entries), filename: `${base}-split.zip`, parts: parts.length };
        });

    return (
        <Card>
            <CardBody className="gap-6">
                <PdfSourcePicker state={picker} />

                {source ? (
                    <>
                        <SegmentedControl
                            label="Split method"
                            value={mode}
                            onChange={(v) => {
                                setMode(v);
                                job.reset();
                            }}
                            options={[
                                { value: "ranges", label: "By page ranges" },
                                { value: "every", label: "Every N pages" },
                                { value: "each", label: "Every page" },
                            ]}
                        />

                        {mode === "ranges" ? (
                            <Field
                                label="Ranges"
                                error={plan.error}
                                hint="Each comma-separated part becomes its own PDF. Example: 1-3, 4-6, 7-"
                            >
                                {(id) => (
                                    <Input
                                        id={id}
                                        value={ranges}
                                        onChange={(e) => {
                                            setRanges(e.target.value);
                                            job.reset();
                                        }}
                                        placeholder="1-3, 4-6, 7-"
                                        autoComplete="off"
                                        aria-invalid={plan.error ? true : undefined}
                                        className="font-mono"
                                    />
                                )}
                            </Field>
                        ) : null}

                        {mode === "every" ? (
                            <Field
                                label="Pages per file"
                                hint={`Document has ${source.pages} pages.`}
                            >
                                {(id) => (
                                    <Input
                                        id={id}
                                        type="number"
                                        min={1}
                                        max={source.pages}
                                        value={every}
                                        onChange={(e) => {
                                            setEvery(Number(e.target.value));
                                            job.reset();
                                        }}
                                        className="w-32"
                                    />
                                )}
                            </Field>
                        ) : null}

                        {plan.groups.length > 0 ? (
                            <div className="grid gap-2">
                                <h3 className="text-sm font-medium">
                                    Preview: {plan.groups.length}{" "}
                                    {plan.groups.length === 1 ? "file" : "files"}
                                </h3>
                                <ul className="grid max-h-48 gap-1.5 overflow-auto sm:grid-cols-2 lg:grid-cols-3">
                                    {plan.groups.slice(0, 60).map((group, i) => (
                                        <li
                                            key={i}
                                            className="flex items-center justify-between gap-2 rounded-lg bg-muted/60 px-3 py-2 text-sm"
                                        >
                                            <span className="font-medium">Part {i + 1}</span>
                                            <span className="text-muted-foreground">
                                                {group.length === 1 ? "page" : "pages"}{" "}
                                                {describePages(group)}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                                {plan.groups.length > 60 ? (
                                    <p className="text-xs text-muted-foreground">
                                        …and {plan.groups.length - 60} more
                                    </p>
                                ) : null}
                            </div>
                        ) : null}

                        {job.result ? (
                            <ResultPanel
                                title={
                                    job.result.parts === 1
                                        ? "Your PDF is ready"
                                        : `Split into ${job.result.parts} PDFs`
                                }
                                details={
                                    job.result.parts === 1
                                        ? job.result.filename
                                        : `${job.result.filename} contains one PDF per part`
                                }
                                blob={job.result.blob}
                                filename={job.result.filename}
                                onReset={picker.clear}
                            />
                        ) : (
                            <RunBar
                                summary={
                                    plan.groups.length > 0
                                        ? `Will create ${plan.groups.length} ${plan.groups.length === 1 ? "PDF" : "PDFs"}${plan.groups.length > 1 ? " in a ZIP" : ""}`
                                        : "Choose how to split the document"
                                }
                                label="Split PDF"
                                icon={<Scissors className="size-4" aria-hidden />}
                                onClick={run}
                                disabled={plan.groups.length === 0 || !!plan.error}
                                running={job.running}
                                progress={job.progress}
                                runningLabel="Splitting…"
                                error={job.error}
                            />
                        )}
                    </>
                ) : null}
            </CardBody>
        </Card>
    );
}
