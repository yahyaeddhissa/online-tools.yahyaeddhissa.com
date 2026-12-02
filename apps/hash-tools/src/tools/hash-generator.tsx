import { useDeferredValue, useMemo, useState } from "react";
import {
    Card,
    CardBody,
    CopyButton,
    Field,
    OutputField,
    SegmentedControl,
    Select,
    Switch,
    Textarea,
    type SelectOption,
} from "@online-tools/ui";
import {
    algorithms,
    defaultAlgorithmId,
    formatDigest,
    getAlgorithm,
    hashText,
    outputFormats,
    type OutputFormat,
} from "~/lib/hashes";
import { utf8 } from "~/lib/bytes";

const algorithmOptions: SelectOption[] = algorithms.map((a) => ({
    value: a.id,
    label: a.label,
    description: `${a.bits}-bit · ${a.group}`,
}));

export default function HashGenerator() {
    const [text, setText] = useState("");
    const [algorithmId, setAlgorithmId] = useState(defaultAlgorithmId);
    const [format, setFormat] = useState<OutputFormat>("hex");
    const [showAll, setShowAll] = useState(false);
    const deferred = useDeferredValue(text);

    const single = useMemo(
        () => formatDigest(hashText(algorithmId, deferred), format),
        [algorithmId, deferred, format],
    );
    const all = useMemo(
        () =>
            showAll
                ? algorithms.map((a) => ({
                      a,
                      digest: formatDigest(hashText(a.id, deferred), format),
                  }))
                : [],
        [showAll, deferred, format],
    );

    return (
        <Card>
            <CardBody>
                <Field
                    label="Text to hash"
                    hint={`${utf8.encode(text).length.toLocaleString()} bytes (UTF-8)`}
                >
                    {(id) => (
                        <Textarea
                            id={id}
                            rows={6}
                            value={text}
                            onChange={(e) => setText(e.target.value)}
                            placeholder="Type or paste text…"
                            autoFocus
                        />
                    )}
                </Field>

                <div className="grid items-end gap-4 sm:grid-cols-2">
                    <Select
                        label="Algorithm"
                        value={algorithmId}
                        onChange={setAlgorithmId}
                        options={algorithmOptions}
                    />
                    <SegmentedControl
                        label="Output format"
                        value={format}
                        onChange={setFormat}
                        options={outputFormats}
                    />
                </div>

                <OutputField
                    label={`${getAlgorithm(algorithmId).label} digest`}
                    value={single}
                    rows={2}
                    filename={`${algorithmId}.txt`}
                />

                <Switch
                    checked={showAll}
                    onCheckedChange={setShowAll}
                    label="Show all algorithms at once"
                />

                {showAll ? (
                    <ul className="divide-y rounded-lg border">
                        {all.map(({ a, digest }) => (
                            <li key={a.id} className="flex items-start gap-3 px-3 py-2.5">
                                <div className="grid min-w-0 flex-1 gap-0.5">
                                    <span className="text-xs font-medium text-muted-foreground">
                                        {a.label}
                                    </span>
                                    <code className="font-mono text-sm break-all">{digest}</code>
                                </div>
                                <CopyButton value={digest} label="Copy" variant="ghost" />
                            </li>
                        ))}
                    </ul>
                ) : null}
            </CardBody>
        </Card>
    );
}
