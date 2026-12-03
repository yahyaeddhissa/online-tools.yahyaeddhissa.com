import { useMemo, useState } from "react";
import { Download } from "lucide-react";
import { Button, Card, CardBody, SegmentedControl, Select, downloadBlob } from "@online-tools/ui";
import { DataPreview } from "~/components/data-preview";
import { useWorkbookSource, WorkbookPicker } from "~/components/workbook-picker";
import { delimiterOptions, formatCsv, type Delimiter } from "~/lib/csv";
import { baseName, describeRows } from "~/lib/sheet";

export default function ExcelToCsv() {
    const [sheetIndex, setSheetIndex] = useState("0");
    const [delimiter, setDelimiter] = useState<Delimiter>(",");
    const picker = useWorkbookSource(() => setSheetIndex("0"));
    const { source } = picker;
    const sheet = source?.sheets[Number(sheetIndex)];

    const csv = useMemo(() => (sheet ? formatCsv(sheet.rows, delimiter) : ""), [sheet, delimiter]);

    const download = () => {
        if (!source || !sheet) return;
        // The UTF-8 byte order mark makes Excel read accented and non-Latin text correctly.
        const blob = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" });
        downloadBlob(blob, `${baseName(source.file.name)}-${sheet.name}.csv`);
    };

    return (
        <Card>
            <CardBody>
                <WorkbookPicker state={picker} />

                {source && sheet ? (
                    <>
                        <div className="grid gap-5 sm:grid-cols-2">
                            <Select
                                label="Sheet"
                                value={sheetIndex}
                                onChange={setSheetIndex}
                                options={source.sheets.map((s, i) => ({
                                    value: String(i),
                                    label: s.name,
                                    description: describeRows(s.rows),
                                }))}
                            />
                            <SegmentedControl
                                label="Separator"
                                value={delimiter}
                                onChange={setDelimiter}
                                options={delimiterOptions}
                            />
                        </div>

                        <DataPreview rows={sheet.rows} />

                        <div className="flex flex-wrap items-center justify-between gap-4 border-t pt-6">
                            <p className="text-sm text-muted-foreground" aria-live="polite">
                                {describeRows(sheet.rows)}
                            </p>
                            <Button size="lg" onClick={download} disabled={sheet.rows.length === 0}>
                                <Download className="size-4" aria-hidden /> Download CSV
                            </Button>
                        </div>
                    </>
                ) : null}
            </CardBody>
        </Card>
    );
}
