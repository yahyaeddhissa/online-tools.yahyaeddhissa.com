import { useMemo, useState } from "react";
import { Clock } from "lucide-react";
import {
    Alert,
    Badge,
    Card,
    CardBody,
    CopyButton,
    Field,
    SegmentedControl,
    Textarea,
} from "@online-tools/ui";
import { PasswordInput } from "~/components/password-input";
import { decodeKey, type KeyEncoding } from "~/lib/hashes";
import { decodeJwt, describeTimeClaims, supportsVerification, verifyHmacJwt } from "~/lib/jwt";

const sample =
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c";

function JsonBlock({ title, value }: { title: string; value: unknown }) {
    const json = JSON.stringify(value, null, 2);
    return (
        <div className="grid content-start gap-1.5">
            <div className="flex items-center justify-between">
                <h3 className="text-sm font-medium">{title}</h3>
                <CopyButton value={json} variant="ghost" />
            </div>
            <pre className="overflow-auto rounded-lg border bg-muted/50 p-3 font-mono text-sm">
                {json}
            </pre>
        </div>
    );
}

export default function JwtDecoder() {
    const [token, setToken] = useState("");
    const [secret, setSecret] = useState("");
    const [secretEncoding, setSecretEncoding] = useState<KeyEncoding>("utf8");

    const decoded = useMemo(() => {
        if (!token.trim()) return null;
        try {
            return { jwt: decodeJwt(token), error: "" };
        } catch (e) {
            return { jwt: null, error: e instanceof Error ? e.message : "Invalid token" };
        }
    }, [token]);

    const jwt = decoded?.jwt ?? null;

    const verification = useMemo(() => {
        if (!jwt || !secret || !supportsVerification(jwt.header.alg)) return null;
        try {
            return { valid: verifyHmacJwt(jwt, decodeKey(secret, secretEncoding)), error: "" };
        } catch (e) {
            return { valid: false, error: e instanceof Error ? e.message : "Verification failed" };
        }
    }, [jwt, secret, secretEncoding]);

    const times = jwt ? describeTimeClaims(jwt.payload) : [];

    return (
        <Card>
            <CardBody>
                <Field
                    label="Encoded token"
                    action={
                        <button
                            type="button"
                            onClick={() => setToken(sample)}
                            className="cursor-pointer text-xs font-medium text-primary hover:underline"
                        >
                            Use example
                        </button>
                    }
                >
                    {(id) => (
                        <Textarea
                            id={id}
                            rows={5}
                            value={token}
                            onChange={(e) => setToken(e.target.value)}
                            placeholder="eyJhbGciOiJIUzI1NiIs…"
                            autoFocus
                            className="break-all"
                        />
                    )}
                </Field>

                {decoded?.error ? <Alert variant="error">{decoded.error}</Alert> : null}

                {jwt ? (
                    <>
                        <div className="grid gap-4 md:grid-cols-2">
                            <JsonBlock title="Header" value={jwt.header} />
                            <JsonBlock title="Payload" value={jwt.payload} />
                        </div>

                        {times.length > 0 ? (
                            <ul className="grid gap-2 text-sm">
                                {times.map((t) => (
                                    <li key={t.claim} className="flex flex-wrap items-center gap-2">
                                        <Clock
                                            className="size-4 text-muted-foreground"
                                            aria-hidden
                                        />
                                        <code className="font-mono">{t.claim}</code>
                                        <span className="text-muted-foreground">
                                            {t.date.toLocaleString()}
                                        </span>
                                        {t.expired ? (
                                            <Badge tone="destructive">expired</Badge>
                                        ) : null}
                                        {t.notYet ? (
                                            <Badge tone="warning">not valid yet</Badge>
                                        ) : null}
                                    </li>
                                ))}
                            </ul>
                        ) : null}

                        <div className="grid gap-4 rounded-lg border p-4">
                            <h3 className="text-sm font-semibold">
                                Signature
                                <Badge className="ml-2">
                                    {String(jwt.header.alg ?? "unknown")}
                                </Badge>
                            </h3>
                            {supportsVerification(jwt.header.alg) ? (
                                <>
                                    <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
                                        <PasswordInput
                                            label="Secret"
                                            value={secret}
                                            onChange={(e) => setSecret(e.target.value)}
                                            placeholder="Signing secret"
                                        />
                                        <SegmentedControl
                                            label="Secret format"
                                            value={secretEncoding}
                                            onChange={setSecretEncoding}
                                            options={[
                                                { value: "utf8", label: "Text" },
                                                { value: "hex", label: "Hex" },
                                                { value: "base64", label: "Base64" },
                                            ]}
                                        />
                                    </div>
                                    {verification ? (
                                        verification.error ? (
                                            <Alert variant="error">{verification.error}</Alert>
                                        ) : verification.valid ? (
                                            <Alert variant="success" title="Signature verified" />
                                        ) : (
                                            <Alert variant="error" title="Invalid signature" />
                                        )
                                    ) : null}
                                </>
                            ) : (
                                <p className="text-sm text-muted-foreground">
                                    Signature verification is available for HS256, HS384 and HS512
                                    tokens. Other algorithms are decoded but not verified.
                                </p>
                            )}
                            <p className="font-mono text-xs break-all text-muted-foreground">
                                {jwt.signature}
                            </p>
                        </div>
                    </>
                ) : null}
                <p className="text-xs text-muted-foreground">
                    Decoding does not validate a token. Never trust claims you haven’t verified.
                </p>
            </CardBody>
        </Card>
    );
}
