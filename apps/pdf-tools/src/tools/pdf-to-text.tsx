import { useMemo, useState } from "react";
import { FileText } from "lucide-react";
import { Alert, Card, CardBody, OutputField, Stat, Switch } from "@online-tools/ui";
import { PageRangeField, useParsedPages } from "~/components/page-range-field";
import { PdfSourcePicker, usePdfSource } from "~/components/pdf-source";
import { RunBar } from "~/components/run-bar";
import { useJob } from "~/components/use-job";
import { openPdf, sanitizeBaseName, yieldToUi } from "~/lib/pdf";

export default function PdfToText() {
    const job = useJob<{ text: string; pages: number }>();
    const picker = usePdfSource(job.reset);
    const { source } = picker;
    const [range, setRange] = useState("");
    const [separators, setSeparators] = useState(true);
    const parsed = useParsedPages(range, source?.pages ?? 0, true);

    const run = () =>
        job.run(async (onProgress) => {
            const session = await openPdf(source!.file);
            try {
                const chunks: string[] = [];
                for (const [i, index] of parsed.pages!.entries()) {
                    const text = (await session.getText(index)).trim();
                    chunks.push(separators ? `--- Page ${index + 1} ---\n${text}` : text);
                    onProgress((i + 1) / parsed.pages!.length);
                    await yieldToUi();
                }
                return { text: chunks.join("\n\n"), pages: chunks.length };
            } finally {
                await session.destroy();
            }
        });

    const stats = useMemo(() => {
        const text = job.result?.text ?? "";
        const body = text.replace(/^--- Page \d+ ---$/gm, "").trim();
        return { words: body ? body.split(/\s+/).length : 0, characters: body.length };
    }, [job.result]);

    return (
        <Card>
            <CardBody className="gap-6">
                <PdfSourcePicker state={picker} />

                {source ? (
                    <>
                        <PageRangeField
                            label="Pages (optional)"
                            value={range}
                            onChange={(v) => {
                                setRange(v);
                                job.reset();
                            }}
                            total={source.pages}
                            parsed={parsed}
                            optionalHint={`Leave empty to extract all ${source.pages} pages.`}
                        />
                        <Switch
                            checked={separators}
                            onCheckedChange={(v) => {
                                setSeparators(v);
                                job.reset();
                            }}
                            label="Mark where each page starts"
                        />

                        <RunBar
                            summary={
                                parsed.pages
                                    ? `${parsed.pages.length} ${parsed.pages.length === 1 ? "page" : "pages"} to read`
                                    : "Fix the page range to continue"
                            }
                            label={job.result ? "Extract again" : "Extract text"}
                            icon={<FileText className="size-4" aria-hidden />}
                            onClick={run}
                            disabled={!parsed.pages}
                            running={job.running}
                            progress={job.progress}
                            runningLabel="Reading…"
                            error={job.error}
                        />

                        {job.result ? (
                            stats.characters === 0 ? (
                                <Alert variant="warning" title="No text found">
                                    This PDF has no selectable text. It may be a scan or a photo of
                                    a document, which needs OCR to read.
                                </Alert>
                            ) : (
                                <div className="grid gap-4">
                                    <div className="grid grid-cols-3 gap-3 sm:max-w-md">
                                        <Stat label="Pages" value={job.result.pages} />
                                        <Stat label="Words" value={stats.words.toLocaleString()} />
                                        <Stat
                                            label="Characters"
                                            value={stats.characters.toLocaleString()}
                                        />
                                    </div>
                                    <OutputField
                                        label="Extracted text"
                                        value={job.result.text}
                                        rows={16}
                                        mono={false}
                                        filename={`${sanitizeBaseName(source.file.name)}.txt`}
                                    />
                                </div>
                            )
                        ) : null}
                    </>
                ) : null}
            </CardBody>
        </Card>
    );
}
