import { useCallback, useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import {
    Button,
    Card,
    CardBody,
    OutputField,
    SegmentedControl,
    Slider,
    Switch,
} from "@online-tools/ui";
import { bytesToBase64, bytesToHex, randomBytes } from "~/lib/bytes";

type Kind = "uuid4" | "uuid7" | "bytes";
type BytesFormat = "hex" | "base64" | "base64url";

function uuidV4() {
    return crypto.randomUUID();
}

function uuidV7() {
    const bytes = randomBytes(16);
    const ts = BigInt(Date.now());
    for (let i = 0; i < 6; i++) bytes[i] = Number((ts >> BigInt(8 * (5 - i))) & 0xffn);
    bytes[6] = (bytes[6]! & 0x0f) | 0x70;
    bytes[8] = (bytes[8]! & 0x3f) | 0x80;
    const hex = bytesToHex(bytes);
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export default function RandomGenerator() {
    const [kind, setKind] = useState<Kind>("uuid4");
    const [count, setCount] = useState(5);
    const [byteLength, setByteLength] = useState(32);
    const [format, setFormat] = useState<BytesFormat>("hex");
    const [upper, setUpper] = useState(false);
    const [hyphens, setHyphens] = useState(true);
    const [output, setOutput] = useState("");

    const generate = useCallback(() => {
        const lines = Array.from({ length: count }, () => {
            if (kind === "bytes") {
                const bytes = randomBytes(byteLength);
                if (format === "hex")
                    return upper ? bytesToHex(bytes).toUpperCase() : bytesToHex(bytes);
                return bytesToBase64(bytes, {
                    url: format === "base64url",
                    pad: format === "base64",
                });
            }
            let id = kind === "uuid4" ? uuidV4() : uuidV7();
            if (!hyphens) id = id.replace(/-/g, "");
            return upper ? id.toUpperCase() : id;
        });
        setOutput(lines.join("\n"));
    }, [kind, count, byteLength, format, upper, hyphens]);

    useEffect(generate, [generate]);

    return (
        <Card>
            <CardBody>
                <SegmentedControl
                    label="Type"
                    value={kind}
                    onChange={setKind}
                    options={[
                        { value: "uuid4", label: "UUID v4" },
                        { value: "uuid7", label: "UUID v7" },
                        { value: "bytes", label: "Random bytes" },
                    ]}
                />

                <div className="grid gap-5 sm:grid-cols-2">
                    <Slider label="How many" min={1} max={100} value={count} onChange={setCount} />
                    {kind === "bytes" ? (
                        <Slider
                            label="Length"
                            min={1}
                            max={256}
                            value={byteLength}
                            onChange={setByteLength}
                            format={(v) => `${v} bytes`}
                        />
                    ) : null}
                </div>

                {kind === "bytes" ? (
                    <SegmentedControl
                        label="Format"
                        value={format}
                        onChange={setFormat}
                        options={[
                            { value: "hex", label: "Hex" },
                            { value: "base64", label: "Base64" },
                            { value: "base64url", label: "Base64URL" },
                        ]}
                    />
                ) : null}

                <div className="flex flex-wrap gap-x-8 gap-y-3">
                    {kind !== "bytes" ? (
                        <Switch checked={hyphens} onCheckedChange={setHyphens} label="Hyphens" />
                    ) : null}
                    {kind !== "bytes" || format === "hex" ? (
                        <Switch checked={upper} onCheckedChange={setUpper} label="Uppercase" />
                    ) : null}
                </div>

                <OutputField
                    label="Result"
                    value={output}
                    rows={Math.min(Math.max(count, 2), 12)}
                    filename="random.txt"
                    extraActions={
                        <Button size="sm" variant="secondary" onClick={generate}>
                            <RefreshCw className="size-4" /> Regenerate
                        </Button>
                    }
                />
                {kind === "uuid7" ? (
                    <p className="text-xs text-muted-foreground">
                        UUID v7 embeds a millisecond timestamp, so values sort by creation time —
                        handy for database keys.
                    </p>
                ) : null}
            </CardBody>
        </Card>
    );
}
