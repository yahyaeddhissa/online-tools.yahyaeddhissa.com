import { useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Combine, Loader2, X } from "lucide-react";
import { Alert, Button, Card, CardBody, FileDropzone, formatBytes, Switch } from "@online-tools/ui";
import { DataPreview } from "~/components/data-preview";
import { ResultPanel } from "~/components/result-panel";
import { RunBar } from "~/components/run-bar";
import { useJob } from "~/components/use-job";
import { excelAccept, readWorkbookFile, writeWorkbook } from "~/lib/excel";
import { baseName, describeRows, mergeRows, type Sheet } from "~/lib/sheet";

interface MergeInput {
    id: number;
    file: File;
    sheet: Sheet;
}

async function readFirstSheet(file: File): Promise<Omit<MergeInput, "id">> {
    const [sheet] = await readWorkbookFile(file);
    if (!sheet) throw new Error(`${file.name} contains no sheets.`);
    return { file, sheet };
}

export default function MergeExcel() {
    const job = useJob<{ blob: Blob; filename: string }>();
    const nextId = useRef(0);
    const [inputs, setInputs] = useState<MergeInput[]>([]);
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState<string[]>([]);
    const [hasHeader, setHasHeader] = useState(true);
    const [addSource, setAddSource] = useState(false);

    const merged = useMemo(
        () =>
            mergeRows(
                inputs.map((input) => ({
                    label: baseName(input.file.name),
                    rows: input.sheet.rows,
                })),
                { hasHeader, addSource },
            ),
        [inputs, hasHeader, addSource],
    );

    const addFiles = async (files: File[]) => {
        setLoading(true);
        setErrors([]);
        job.reset();
        const settled = await Promise.allSettled(files.map(readFirstSheet));
        const added: MergeInput[] = [];
        const failed: string[] = [];
        for (const result of settled) {
            if (result.status === "fulfilled") {
                added.push({ id: nextId.current++, ...result.value });
            } else {
                failed.push(
                    result.reason instanceof Error
                        ? result.reason.message
                        : "Could not read a file",
                );
            }
        }
        setInputs((prev) => [...prev, ...added]);
        setErrors(failed);
        setLoading(false);
    };

    const remove = (id: number) => {
        job.reset();
        setInputs((prev) => prev.filter((input) => input.id !== id));
    };

    const move = (index: number, delta: number) => {
        job.reset();
        setInputs((prev) => {
            const target = index + delta;
            if (target < 0 || target >= prev.length) return prev;
            const next = [...prev];
            const [item] = next.splice(index, 1);
            if (!item) return prev;
            next.splice(target, 0, item);
            return next;
        });
    };

    const merge = () =>
        job.run(async () => ({
            blob: await writeWorkbook([{ name: "Merged", rows: merged, hasHeader }]),
            filename: "merged.xlsx",
        }));

    return (
        <Card>
            <CardBody>
                <FileDropzone
                    accept={excelAccept}
                    multiple
                    disabled={loading}
                    onFiles={addFiles}
                    icon={
                        loading ? (
                            <Loader2 className="size-9 animate-spin" aria-hidden />
                        ) : (
                            <Combine className="size-9" aria-hidden />
                        )
                    }
                    title={
                        loading
                            ? "Reading your files…"
                            : "Drop Excel files here, or click to browse"
                    }
                    description="Each file contributes its first sheet. Your files stay on your device."
                />
                {errors.map((message) => (
                    <Alert key={message} variant="error">
                        {message}
                    </Alert>
                ))}

                {inputs.length > 0 ? (
                    <>
                        <ol className="grid gap-2">
                            {inputs.map((input, index) => (
                                <li
                                    key={input.id}
                                    className="flex flex-wrap items-center gap-3 rounded-lg border bg-muted/40 p-3"
                                >
                                    <span className="grid size-7 shrink-0 place-items-center rounded-md bg-primary-soft text-sm font-semibold text-primary">
                                        {index + 1}
                                    </span>
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate font-medium" title={input.file.name}>
                                            {input.file.name}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            Sheet “{input.sheet.name}” ·{" "}
                                            {describeRows(input.sheet.rows)} ·{" "}
                                            {formatBytes(input.file.size)}
                                        </p>
                                    </div>
                                    <div className="flex gap-1">
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            aria-label={`Move ${input.file.name} up`}
                                            disabled={index === 0}
                                            onClick={() => move(index, -1)}
                                        >
                                            <ArrowUp className="size-4" aria-hidden />
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            aria-label={`Move ${input.file.name} down`}
                                            disabled={index === inputs.length - 1}
                                            onClick={() => move(index, 1)}
                                        >
                                            <ArrowDown className="size-4" aria-hidden />
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            aria-label={`Remove ${input.file.name}`}
                                            onClick={() => remove(input.id)}
                                        >
                                            <X className="size-4" aria-hidden />
                                        </Button>
                                    </div>
                                </li>
                            ))}
                        </ol>

                        <div className="flex flex-wrap gap-x-8 gap-y-3">
                            <Switch
                                checked={hasHeader}
                                onCheckedChange={(v) => {
                                    setHasHeader(v);
                                    job.reset();
                                }}
                                label="First row is a header (kept once)"
                            />
                            <Switch
                                checked={addSource}
                                onCheckedChange={(v) => {
                                    setAddSource(v);
                                    job.reset();
                                }}
                                label="Add a Source column with the file name"
                            />
                        </div>

                        <DataPreview rows={merged} hasHeader={hasHeader} />

                        {job.result ? (
                            <ResultPanel
                                title="Your merged workbook is ready"
                                details={`${inputs.length} files · ${describeRows(merged)}`}
                                blob={job.result.blob}
                                filename={job.result.filename}
                                onReset={() => {
                                    job.reset();
                                    setInputs([]);
                                }}
                            />
                        ) : (
                            <RunBar
                                summary={`${inputs.length} ${inputs.length === 1 ? "file" : "files"} · ${describeRows(merged)}`}
                                label="Merge files"
                                icon={<Combine className="size-4" aria-hidden />}
                                onClick={merge}
                                disabled={merged.length === 0}
                                running={job.running}
                                runningLabel="Merging…"
                                error={job.error}
                            />
                        )}
                    </>
                ) : null}
            </CardBody>
        </Card>
    );
}
