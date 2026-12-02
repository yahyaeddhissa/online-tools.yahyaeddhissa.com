import { useMemo, useState } from "react";
import { Check } from "lucide-react";
import { Alert, Badge, Card, CardBody, Field, Input, Textarea } from "@online-tools/ui";
import { bytesToHex, base64ToBytes } from "~/lib/bytes";
import { hashText } from "~/lib/hashes";
import { identifyHash } from "~/lib/identify";

function normalize(hash: string, encoding: string) {
    const value = hash.trim();
    if (encoding === "hex") return value.replace(/^0x/i, "").toLowerCase();
    try {
        return bytesToHex(base64ToBytes(value));
    } catch {
        return "";
    }
}

export default function HashIdentifier() {
    const [hash, setHash] = useState("");
    const [plaintext, setPlaintext] = useState("");

    const result = useMemo(() => identifyHash(hash), [hash]);

    const matchedId = useMemo(() => {
        if (!result || !plaintext) return null;
        const target = normalize(hash, result.encoding);
        return result.candidates.find(
            (c) => c.algorithmId && bytesToHex(hashText(c.algorithmId, plaintext)) === target,
        )?.algorithmId;
    }, [result, hash, plaintext]);

    return (
        <Card>
            <CardBody>
                <Field label="Hash" hint="Hex, Base64 or a password-hash string such as $2b$12$…">
                    {(id) => (
                        <Textarea
                            id={id}
                            rows={3}
                            value={hash}
                            onChange={(e) => setHash(e.target.value)}
                            placeholder="Paste a hash…"
                            autoFocus
                        />
                    )}
                </Field>

                {result ? (
                    <div className="grid gap-3">
                        <div className="flex flex-wrap items-center gap-2 text-sm">
                            <Badge tone="primary">{result.encoding}</Badge>
                            {result.bits ? <Badge>{result.bits}-bit</Badge> : null}
                        </div>
                        {result.candidates.length > 0 ? (
                            <ul className="grid gap-2 sm:grid-cols-2">
                                {result.candidates.map((c) => (
                                    <li
                                        key={c.name}
                                        className="flex items-center justify-between gap-2 rounded-lg border px-3 py-2.5 text-sm"
                                    >
                                        <span className="font-medium">{c.name}</span>
                                        {matchedId && c.algorithmId === matchedId ? (
                                            <Badge tone="success">
                                                <Check className="size-3" /> matches plaintext
                                            </Badge>
                                        ) : (
                                            <Badge
                                                tone={
                                                    c.confidence === "likely"
                                                        ? "primary"
                                                        : "neutral"
                                                }
                                            >
                                                {c.confidence}
                                            </Badge>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <Alert variant="warning" title="No known algorithm matches">
                                The format or length doesn’t correspond to a common hash. Check for
                                extra characters or whitespace.
                            </Alert>
                        )}
                    </div>
                ) : null}

                {result && result.candidates.some((c) => c.algorithmId) ? (
                    <Field
                        label="Confirm with the original text (optional)"
                        hint="If you know the plaintext, we’ll hash it with each candidate and highlight the match."
                    >
                        {(id) => (
                            <Input
                                id={id}
                                value={plaintext}
                                onChange={(e) => setPlaintext(e.target.value)}
                                placeholder="Original text"
                            />
                        )}
                    </Field>
                ) : null}
                {plaintext &&
                result &&
                result.candidates.some((c) => c.algorithmId) &&
                !matchedId ? (
                    <Alert variant="info">
                        No candidate algorithm produces this hash from that text.
                    </Alert>
                ) : null}
            </CardBody>
        </Card>
    );
}
