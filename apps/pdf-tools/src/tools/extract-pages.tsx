import { useState } from "react";
import { Eraser, FileOutput } from "lucide-react";
import { Card, CardBody, SegmentedControl } from "@online-tools/ui";
import { PageRangeField, useParsedPages } from "~/components/page-range-field";
import { PdfSourcePicker, usePdfSource } from "~/components/pdf-source";
import { ResultPanel } from "~/components/result-panel";
import { RunBar } from "~/components/run-bar";
import { useJob } from "~/components/use-job";
import { extractPages, pdfBlob, removePages, sanitizeBaseName } from "~/lib/pdf";

type Mode = "keep" | "remove";

interface Output {
    blob: Blob;
    filename: string;
    pages: number;
}

export default function ExtractPages() {
    const job = useJob<Output>();
    const picker = usePdfSource(job.reset);
    const { source } = picker;
    const [mode, setMode] = useState<Mode>("keep");
    const [range, setRange] = useState("");
    const parsed = useParsedPages(range, source?.pages ?? 0);

    const resulting = parsed.pages
        ? mode === "keep"
            ? parsed.pages.length
            : source!.pages - parsed.pages.length
        : 0;
    const removesEverything = mode === "remove" && parsed.pages !== null && resulting === 0;

    const run = () =>
        job.run(async () => {
            const bytes =
                mode === "keep"
                    ? await extractPages(source!.file, parsed.pages!)
                    : await removePages(source!.file, parsed.pages!);
            const base = sanitizeBaseName(source!.file.name);
            return {
                blob: pdfBlob(bytes),
                filename: `${base}-${mode === "keep" ? "extracted" : "trimmed"}.pdf`,
                pages: resulting,
            };
        });

    return (
        <Card>
            <CardBody className="gap-6">
                <PdfSourcePicker state={picker} />

                {source ? (
                    <>
                        <SegmentedControl
                            label="What do you want to do?"
                            value={mode}
                            onChange={(v) => {
                                setMode(v);
                                job.reset();
                            }}
                            options={[
                                { value: "keep", label: "Keep only these pages" },
                                { value: "remove", label: "Delete these pages" },
                            ]}
                        />

                        <PageRangeField
                            value={range}
                            onChange={(v) => {
                                setRange(v);
                                job.reset();
                            }}
                            total={source.pages}
                            parsed={parsed}
                        />

                        {job.result ? (
                            <ResultPanel
                                title="Your PDF is ready"
                                details={`${job.result.filename} · ${job.result.pages} ${job.result.pages === 1 ? "page" : "pages"}`}
                                blob={job.result.blob}
                                filename={job.result.filename}
                                onReset={picker.clear}
                            />
                        ) : (
                            <RunBar
                                summary={
                                    removesEverything
                                        ? "That would remove every page"
                                        : parsed.pages
                                            ? `The new PDF will have ${resulting} ${resulting === 1 ? "page" : "pages"}`
                                            : "Enter the pages to " +
                                            (mode === "keep" ? "keep" : "delete")
                                }
                                label={mode === "keep" ? "Extract pages" : "Delete pages"}
                                icon={
                                    mode === "keep" ? (
                                        <FileOutput className="size-4" aria-hidden />
                                    ) : (
                                        <Eraser className="size-4" aria-hidden />
                                    )
                                }
                                onClick={run}
                                disabled={!parsed.pages || removesEverything}
                                running={job.running}
                                runningLabel="Working…"
                                error={job.error}
                            />
                        )}
                    </>
                ) : null}
            </CardBody>
        </Card>
    );
}
