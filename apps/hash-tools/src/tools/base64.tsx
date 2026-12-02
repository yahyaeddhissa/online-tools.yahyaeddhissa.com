import { useMemo, useState } from "react";
import { ArrowDownUp, Download } from "lucide-react";
import {
    Alert,
    Button,
    Card,
    CardBody,
    Field,
    FileDropzone,
    OutputField,
    SegmentedControl,
    Switch,
    Tabs,
    Textarea,
    downloadBlob,
    formatBytes,
} from "@online-tools/ui";
import { base64ToBytes, bytesToBase64, utf8 } from "~/lib/bytes";

type Direction = "encode" | "decode";
type Source = "text" | "file";

function isValidUtf8(bytes: Uint8Array) {
    try {
        new TextDecoder("utf-8", { fatal: true }).decode(bytes);
        return true;
    } catch {
        return false;
    }
}

export default function Base64Tool() {
    const [direction, setDirection] = useState<Direction>("encode");
    const [source, setSource] = useState<Source>("text");
    const [text, setText] = useState("");
    const [file, setFile] = useState<File | null>(null);
    const [fileBase64, setFileBase64] = useState("");
    const [urlSafe, setUrlSafe] = useState(false);
    const [padding, setPadding] = useState(true);
    const [error, setError] = useState("");

    const result = useMemo(() => {
        if (source !== "text" || !text)
            return { output: "", error: "", binary: null as Uint8Array | null };
        try {
            if (direction === "encode") {
                return {
                    output: bytesToBase64(utf8.encode(text), { url: urlSafe, pad: padding }),
                    error: "",
                    binary: null,
                };
            }
            const bytes = base64ToBytes(text);
            return isValidUtf8(bytes)
                ? { output: utf8.decode(bytes), error: "", binary: null }
                : { output: "", error: "", binary: bytes };
        } catch (e) {
            return {
                output: "",
                error: e instanceof Error ? e.message : "Invalid input",
                binary: null,
            };
        }
    }, [source, text, direction, urlSafe, padding]);

    const loadFile = async (f: File | undefined) => {
        setFile(f ?? null);
        setFileBase64("");
        setError("");
        if (!f) return;
        try {
            const bytes = new Uint8Array(await f.arrayBuffer());
            if (direction === "encode")
                setFileBase64(bytesToBase64(bytes, { url: urlSafe, pad: padding }));
            else {
                downloadBlob(
                    base64ToBytes(utf8.decode(bytes)),
                    f.name.replace(/\.(txt|b64|base64)$/i, "") || "decoded",
                );
            }
        } catch (e) {
            setError(e instanceof Error ? e.message : "Could not process the file");
        }
    };

    const switchDirection = () => {
        // Swap so the current output becomes the next input.
        if (source === "text" && result.output) setText(result.output);
        setDirection((d) => (d === "encode" ? "decode" : "encode"));
        setFile(null);
        setFileBase64("");
        setError("");
    };

    const encoding = direction === "encode";

    return (
        <Card>
            <CardBody>
                <Tabs
                    label="Mode"
                    value={direction}
                    onChange={(v) => {
                        setDirection(v);
                        setFile(null);
                        setFileBase64("");
                        setError("");
                    }}
                    items={[
                        { value: "encode", label: "Encode" },
                        { value: "decode", label: "Decode" },
                    ]}
                >
                    <SegmentedControl
                        label="Input"
                        value={source}
                        onChange={setSource}
                        options={[
                            { value: "text", label: "Text" },
                            { value: "file", label: "File" },
                        ]}
                    />

                    {source === "text" ? (
                        <>
                            <Field label={encoding ? "Text" : "Base64"}>
                                {(id) => (
                                    <Textarea
                                        id={id}
                                        rows={7}
                                        value={text}
                                        onChange={(e) => setText(e.target.value)}
                                        placeholder={
                                            encoding ? "Text to encode…" : "Base64 to decode…"
                                        }
                                        autoFocus
                                    />
                                )}
                            </Field>
                            <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
                                {encoding ? (
                                    <>
                                        <Switch
                                            checked={urlSafe}
                                            onCheckedChange={setUrlSafe}
                                            label="URL-safe alphabet"
                                        />
                                        <Switch
                                            checked={padding}
                                            onCheckedChange={setPadding}
                                            label="Padding (=)"
                                        />
                                    </>
                                ) : null}
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={switchDirection}
                                    className="ml-auto"
                                >
                                    <ArrowDownUp className="size-4" /> Swap
                                </Button>
                            </div>
                            {result.error ? <Alert variant="error">{result.error}</Alert> : null}
                            {result.binary ? (
                                <Alert
                                    variant="info"
                                    title={`Decoded to ${formatBytes(result.binary.length)} of binary data`}
                                >
                                    <Button
                                        size="sm"
                                        className="mt-2"
                                        onClick={() =>
                                            downloadBlob(
                                                result.binary!,
                                                "decoded.bin",
                                                "application/octet-stream",
                                            )
                                        }
                                    >
                                        <Download className="size-4" /> Download file
                                    </Button>
                                </Alert>
                            ) : (
                                <OutputField
                                    label={encoding ? "Base64" : "Decoded text"}
                                    value={result.output}
                                    rows={7}
                                    filename="output.txt"
                                />
                            )}
                        </>
                    ) : (
                        <>
                            <FileDropzone
                                onFiles={([f]) => loadFile(f)}
                                title={
                                    file
                                        ? file.name
                                        : encoding
                                          ? "Drop a file to encode"
                                          : "Drop a Base64 text file to decode"
                                }
                                description={file ? formatBytes(file.size) : undefined}
                                compact
                            />
                            {error ? <Alert variant="error">{error}</Alert> : null}
                            {encoding && fileBase64 ? (
                                <OutputField
                                    label="Base64"
                                    value={fileBase64}
                                    rows={8}
                                    filename={`${file?.name ?? "file"}.b64.txt`}
                                />
                            ) : null}
                            {!encoding ? (
                                <p className="text-xs text-muted-foreground">
                                    The decoded file is downloaded automatically.
                                </p>
                            ) : null}
                        </>
                    )}
                </Tabs>
            </CardBody>
        </Card>
    );
}
