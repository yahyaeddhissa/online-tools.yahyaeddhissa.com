import { useMemo, useState } from "react";
import { ArrowDownUp } from "lucide-react";
import {
    Alert,
    Button,
    Card,
    CardBody,
    Field,
    OutputField,
    SegmentedControl,
    Select,
    Switch,
    Tabs,
    Textarea,
} from "@online-tools/ui";
import {
    decode,
    defaultEncodingOptions,
    encode,
    type EncodingMode,
    type EncodingOptions,
} from "~/lib/encoding";

type Direction = "encode" | "decode";

const modes: { value: EncodingMode; label: string }[] = [
    { value: "hex", label: "Hex" },
    { value: "binary", label: "Binary" },
    { value: "url", label: "URL (percent)" },
    { value: "html", label: "HTML entities" },
];

const separators = [
    { value: " ", label: "Space" },
    { value: "", label: "None" },
    { value: ",", label: "Comma" },
    { value: ":", label: "Colon" },
    { value: "\n", label: "New line" },
];

export default function EncodingConverter() {
    const [mode, setMode] = useState<EncodingMode>("hex");
    const [direction, setDirection] = useState<Direction>("encode");
    const [input, setInput] = useState("");
    const [options, setOptions] = useState<EncodingOptions>(defaultEncodingOptions);
    const set = <K extends keyof EncodingOptions>(k: K, v: EncodingOptions[K]) =>
        setOptions((o) => ({ ...o, [k]: v }));

    const { output, error } = useMemo(() => {
        if (!input) return { output: "", error: "" };
        try {
            return {
                output: direction === "encode" ? encode(mode, input, options) : decode(mode, input),
                error: "",
            };
        } catch (e) {
            return { output: "", error: e instanceof Error ? e.message : "Invalid input" };
        }
    }, [mode, direction, input, options]);

    const separated = mode === "hex" || mode === "binary";
    const encoding = direction === "encode";

    return (
        <Card>
            <CardBody>
                <Tabs
                    label="Mode"
                    value={direction}
                    onChange={setDirection}
                    items={[
                        { value: "encode", label: "Encode" },
                        { value: "decode", label: "Decode" },
                    ]}
                >
                    <Select
                        label="Format"
                        value={mode}
                        onChange={setMode}
                        options={modes}
                        className="sm:max-w-xs"
                    />

                    <Field
                        label={
                            encoding
                                ? "Text"
                                : `${modes.find((m) => m.value === mode)?.label} input`
                        }
                    >
                        {(id) => (
                            <Textarea
                                id={id}
                                rows={6}
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder={
                                    encoding ? "Text to encode…" : "Encoded text to decode…"
                                }
                            />
                        )}
                    </Field>

                    <div className="flex flex-wrap items-end gap-x-8 gap-y-4">
                        {encoding && separated ? (
                            <Select
                                label="Separator"
                                value={options.separator}
                                onChange={(v) => set("separator", v)}
                                options={separators}
                                className="w-40"
                            />
                        ) : null}
                        {encoding && mode === "hex" ? (
                            <Switch
                                checked={options.uppercase}
                                onCheckedChange={(v) => set("uppercase", v)}
                                label="Uppercase"
                            />
                        ) : null}
                        {encoding && mode === "url" ? (
                            <SegmentedControl
                                label="Scope"
                                value={options.component ? "component" : "uri"}
                                onChange={(v) => set("component", v === "component")}
                                options={[
                                    { value: "component", label: "Component" },
                                    { value: "uri", label: "Full URI" },
                                ]}
                            />
                        ) : null}
                        {encoding && mode === "html" ? (
                            <Switch
                                checked={options.escapeNonAscii}
                                onCheckedChange={(v) => set("escapeNonAscii", v)}
                                label="Escape non-ASCII"
                            />
                        ) : null}
                        <Button
                            variant="outline"
                            size="sm"
                            className="ml-auto"
                            onClick={() => {
                                if (output) setInput(output);
                                setDirection(encoding ? "decode" : "encode");
                            }}
                        >
                            <ArrowDownUp className="size-4" /> Swap
                        </Button>
                    </div>

                    {error ? <Alert variant="error">{error}</Alert> : null}
                    <OutputField
                        label={encoding ? "Encoded" : "Decoded text"}
                        value={output}
                        rows={6}
                        mono={encoding}
                    />
                </Tabs>
            </CardBody>
        </Card>
    );
}
