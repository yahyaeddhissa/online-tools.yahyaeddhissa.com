import { useEffect, useState } from "react";
import { Eraser, Save } from "lucide-react";
import { Button, Card, CardBody, Field, Input } from "@online-tools/ui";
import { PdfSourcePicker, usePdfSource } from "~/components/pdf-source";
import { ResultPanel } from "~/components/result-panel";
import { RunBar } from "~/components/run-bar";
import { useJob } from "~/components/use-job";
import {
    pdfBlob,
    readMetadata,
    sanitizeBaseName,
    writeMetadata,
    type PdfMetadata,
} from "~/lib/pdf";

const empty: PdfMetadata = {
    title: "",
    author: "",
    subject: "",
    keywords: "",
    creator: "",
    producer: "",
};

const fields: { key: keyof PdfMetadata; label: string; hint?: string }[] = [
    { key: "title", label: "Title" },
    { key: "author", label: "Author" },
    { key: "subject", label: "Subject" },
    { key: "keywords", label: "Keywords", hint: "Separate with commas" },
    { key: "creator", label: "Created with" },
    { key: "producer", label: "PDF producer" },
];

export default function EditMetadata() {
    const job = useJob<{ blob: Blob; filename: string }>();
    const picker = usePdfSource(job.reset);
    const { source } = picker;
    const [original, setOriginal] = useState<PdfMetadata>(empty);
    const [meta, setMeta] = useState<PdfMetadata>(empty);
    const [loadError, setLoadError] = useState("");

    useEffect(() => {
        if (!source) {
            setOriginal(empty);
            setMeta(empty);
            return;
        }
        let cancelled = false;
        readMetadata(source.file)
            .then((m) => {
                if (cancelled) return;
                setOriginal(m);
                setMeta(m);
                setLoadError("");
            })
            .catch(
                (e) =>
                    !cancelled &&
                    setLoadError(e instanceof Error ? e.message : "Could not read metadata"),
            );
        return () => {
            cancelled = true;
        };
    }, [source]);

    const dirty = fields.some((f) => meta[f.key] !== original[f.key]);

    const run = () =>
        job.run(async () => {
            const bytes = await writeMetadata(source!.file, meta);
            return {
                blob: pdfBlob(bytes),
                filename: `${sanitizeBaseName(source!.file.name)}-info.pdf`,
            };
        });

    return (
        <Card>
            <CardBody className="gap-6">
                <PdfSourcePicker state={picker} />

                {source ? (
                    <>
                        <div className="flex items-center justify-between gap-3">
                            <p className="text-sm text-muted-foreground">
                                Document information is stored inside the PDF and shown by viewers.
                            </p>
                            <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                    setMeta(empty);
                                    job.reset();
                                }}
                            >
                                <Eraser className="size-4" aria-hidden /> Clear all
                            </Button>
                        </div>

                        <div className="grid gap-5 sm:grid-cols-2">
                            {fields.map((f) => (
                                <Field key={f.key} label={f.label} hint={f.hint}>
                                    {(id) => (
                                        <Input
                                            id={id}
                                            value={meta[f.key]}
                                            onChange={(e) => {
                                                setMeta({ ...meta, [f.key]: e.target.value });
                                                job.reset();
                                            }}
                                            autoComplete="off"
                                        />
                                    )}
                                </Field>
                            ))}
                        </div>

                        {job.result ? (
                            <ResultPanel
                                title="Your updated PDF is ready"
                                details={job.result.filename}
                                blob={job.result.blob}
                                filename={job.result.filename}
                                onReset={picker.clear}
                            />
                        ) : (
                            <RunBar
                                summary={dirty ? "You have unsaved changes" : "No changes yet"}
                                label="Save changes"
                                icon={<Save className="size-4" aria-hidden />}
                                onClick={run}
                                disabled={!dirty}
                                running={job.running}
                                runningLabel="Saving…"
                                error={job.error || loadError}
                            />
                        )}
                    </>
                ) : null}
            </CardBody>
        </Card>
    );
}
