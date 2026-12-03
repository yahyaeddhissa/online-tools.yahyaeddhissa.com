import { useState } from "react";
import { Table } from "lucide-react";
import {
    Alert,
    Card,
    CardBody,
    Field,
    FileDropzone,
    Input,
    SegmentedControl,
    Switch,
    Textarea,
    type SegmentedOption,
} from "@online-tools/ui";
import { DataPreview } from "~/components/data-preview";
import { ResultPanel } from "~/components/result-panel";
import { RunBar } from "~/components/run-bar";
import { useJob } from "~/components/use-job";
import { csvToRows, delimiterOptions, detectDelimiter, type Delimiter } from "~/lib/csv";
import { writeWorkbook } from "~/lib/excel";
import { baseName, describeRows, type Row } from "~/lib/sheet";

type DelimiterChoice = "auto" | Delimiter;

const choiceOptions: SegmentedOption<DelimiterChoice>[] = [
    { value: "auto", label: "Auto" },
    ...delimiterOptions,
];

export default function CsvToExcel() {
    const job = useJob<{ blob: Blob; filename: string }>();
    const [text, setText] = useState("");
    const [fileName, setFileName] = useState("data");
    const [loadError, setLoadError] = useState("");
    const [choice, setChoice] = useState<DelimiterChoice>("auto");
    const [hasHeader, setHasHeader] = useState(true);
    const [convert, setConvert] = useState(true);
    const [sheetName, setSheetName] = useState("Sheet1");

    const delimiter = choice === "auto" ? detectDelimiter(text) : choice;
    const delimiterLabel = delimiterOptions.find((o) => o.value === delimiter)?.label;
    const rows: Row[] = csvToRows(text, delimiter, { convert, hasHeader });

    const loadFile = async (file: File) => {
        setLoadError("");
        job.reset();
        try {
            setText(await file.text());
            setFileName(baseName(file.name));
        } catch {
            setLoadError("Could not read this file.");
        }
    };

    const reset = () => {
        job.reset();
        setText("");
        setFileName("data");
    };

    const create = () =>
        job.run(async () => ({
            blob: await writeWorkbook([{ name: sheetName.trim() || "Sheet1", rows, hasHeader }]),
            filename: `${fileName}.xlsx`,
        }));

    return (
        <Card>
            <CardBody>
                <FileDropzone
                    accept=".csv,text/csv"
                    compact
                    onFiles={([file]) => file && loadFile(file)}
                    icon={<Table className="size-6" aria-hidden />}
                    title="Drop a CSV file here, or click to browse"
                    description="You can also paste CSV into the box below."
                />
                {loadError ? <Alert variant="error">{loadError}</Alert> : null}

                <Field label="CSV">
                    {(id) => (
                        <Textarea
                            id={id}
                            rows={8}
                            value={text}
                            onChange={(e) => {
                                setText(e.target.value);
                                job.reset();
                            }}
                            placeholder={"name,age\nAda,36\nGrace,45"}
                        />
                    )}
                </Field>

                <div className="grid gap-5 sm:grid-cols-2">
                    <SegmentedControl
                        label="Separator"
                        value={choice}
                        onChange={(v) => {
                            setChoice(v);
                            job.reset();
                        }}
                        options={choiceOptions}
                    />
                    <Field label="Sheet name" hint="Up to 31 characters.">
                        {(id) => (
                            <Input
                                id={id}
                                value={sheetName}
                                maxLength={31}
                                onChange={(e) => {
                                    setSheetName(e.target.value);
                                    job.reset();
                                }}
                            />
                        )}
                    </Field>
                </div>

                <div className="flex flex-wrap gap-x-8 gap-y-3">
                    <Switch
                        checked={hasHeader}
                        onCheckedChange={(v) => {
                            setHasHeader(v);
                            job.reset();
                        }}
                        label="First row is a header"
                    />
                    <Switch
                        checked={convert}
                        onCheckedChange={(v) => {
                            setConvert(v);
                            job.reset();
                        }}
                        label="Convert numbers"
                    />
                </div>

                {rows.length > 0 ? <DataPreview rows={rows} hasHeader={hasHeader} /> : null}

                {job.result ? (
                    <ResultPanel
                        title="Your Excel file is ready"
                        details={job.result.filename}
                        blob={job.result.blob}
                        filename={job.result.filename}
                        onReset={reset}
                    />
                ) : (
                    <RunBar
                        summary={
                            rows.length > 0
                                ? `${describeRows(rows)} · ${delimiterLabel} separator`
                                : "Paste CSV or drop a file to get started"
                        }
                        label="Create Excel file"
                        icon={<Table className="size-4" aria-hidden />}
                        onClick={create}
                        disabled={rows.length === 0}
                        running={job.running}
                        runningLabel="Creating…"
                        error={job.error}
                    />
                )}
            </CardBody>
        </Card>
    );
}
