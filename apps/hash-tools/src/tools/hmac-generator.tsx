import { useMemo, useState } from "react";
import {
    Card,
    CardBody,
    Alert,
    Field,
    OutputField,
    SegmentedControl,
    Select,
    Textarea,
    Input,
    type SelectOption,
} from "@online-tools/ui";
import { utf8 } from "~/lib/bytes";
import {
    decodeKey,
    formatDigest,
    hmacAlgorithms,
    hmacBytes,
    outputFormats,
    type KeyEncoding,
    type OutputFormat,
} from "~/lib/hashes";

const algorithmOptions: SelectOption[] = hmacAlgorithms.map((a) => ({
    value: a.id,
    label: `HMAC-${a.label}`,
}));

const keyEncodings: { value: KeyEncoding; label: string }[] = [
    { value: "utf8", label: "Text" },
    { value: "hex", label: "Hex" },
    { value: "base64", label: "Base64" },
];

export default function HmacGenerator() {
    const [message, setMessage] = useState("");
    const [key, setKey] = useState("");
    const [keyEncoding, setKeyEncoding] = useState<KeyEncoding>("utf8");
    const [algorithmId, setAlgorithmId] = useState("sha256");
    const [format, setFormat] = useState<OutputFormat>("hex");

    const { digest, error } = useMemo(() => {
        try {
            const mac = hmacBytes(algorithmId, decodeKey(key, keyEncoding), utf8.encode(message));
            return { digest: formatDigest(mac, format), error: "" };
        } catch (e) {
            return { digest: "", error: e instanceof Error ? e.message : "Invalid input" };
        }
    }, [message, key, keyEncoding, algorithmId, format]);

    return (
        <Card>
            <CardBody>
                <Field label="Message">
                    {(id) => (
                        <Textarea
                            id={id}
                            rows={5}
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            placeholder="Message to authenticate…"
                        />
                    )}
                </Field>

                <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
                    <Field label="Secret key">
                        {(id) => (
                            <Input
                                id={id}
                                value={key}
                                onChange={(e) => setKey(e.target.value)}
                                placeholder="Shared secret"
                                autoComplete="off"
                                className="font-mono"
                            />
                        )}
                    </Field>
                    <SegmentedControl
                        label="Key format"
                        value={keyEncoding}
                        onChange={setKeyEncoding}
                        options={keyEncodings}
                    />
                </div>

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

                {error ? <Alert variant="error">{error}</Alert> : null}
                <OutputField label="HMAC" value={digest} rows={2} />
            </CardBody>
        </Card>
    );
}
