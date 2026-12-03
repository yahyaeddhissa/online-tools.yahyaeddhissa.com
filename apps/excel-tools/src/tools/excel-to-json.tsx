import { useMemo, useState } from "react";
import { Card, CardBody, OutputField, Select, Switch } from "@online-tools/ui";
import { useWorkbookSource, WorkbookPicker } from "~/components/workbook-picker";
import { baseName, describeRows, toJsonRows } from "~/lib/sheet";

export default function ExcelToJson() {
    const [sheetIndex, setSheetIndex] = useState("0");
    const [hasHeader, setHasHeader] = useState(true);
    const picker = useWorkbookSource(() => setSheetIndex("0"));
    const { source } = picker;
    const sheet = source?.sheets[Number(sheetIndex)];

    const json = useMemo(
        () => (sheet ? JSON.stringify(toJsonRows(sheet.rows, hasHeader), null, 2) : ""),
        [sheet, hasHeader],
    );

    return (
        <Card>
            <CardBody>
                <WorkbookPicker state={picker} />

                {source && sheet ? (
                    <>
                        <div className="grid gap-5 sm:grid-cols-2 sm:items-end">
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
                            <Switch
                                checked={hasHeader}
                                onCheckedChange={setHasHeader}
                                label="First row contains column names"
                            />
                        </div>

                        <OutputField
                            label="JSON"
                            value={json}
                            rows={14}
                            filename={`${baseName(source.file.name)}-${sheet.name}.json`}
                        />
                    </>
                ) : null}
            </CardBody>
        </Card>
    );
}
