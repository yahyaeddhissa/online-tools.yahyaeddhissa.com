import { useState } from "react";
import { KeyRound } from "lucide-react";
import { Alert, Button, Card, CardBody, OutputField, Select, Tabs } from "@online-tools/ui";
import { generateKeyPair, keyPairTypes, type KeyPairType } from "~/lib/crypto";

type Format = "pem" | "jwk";

export default function KeyPairGenerator() {
    const [type, setType] = useState<KeyPairType>("rsa-2048");
    const [format, setFormat] = useState<Format>("pem");
    const [keys, setKeys] = useState<Awaited<ReturnType<typeof generateKeyPair>> | null>(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");

    const generate = async () => {
        setBusy(true);
        setError("");
        try {
            setKeys(await generateKeyPair(type));
        } catch (e) {
            setError(e instanceof Error ? e.message : "Key generation failed");
        } finally {
            setBusy(false);
        }
    };

    return (
        <Card>
            <CardBody>
                <div className="grid items-end gap-4 sm:grid-cols-[1fr_auto]">
                    <Select
                        label="Key type"
                        value={type}
                        onChange={(v) => {
                            setType(v);
                            setKeys(null);
                        }}
                        options={keyPairTypes}
                    />
                    <Button size="lg" onClick={generate} loading={busy}>
                        <KeyRound className="size-4" />
                        Generate key pair
                    </Button>
                </div>

                {error ? <Alert variant="error">{error}</Alert> : null}

                {keys ? (
                    <Tabs
                        label="Key format"
                        value={format}
                        onChange={setFormat}
                        items={[
                            { value: "pem", label: "PEM" },
                            { value: "jwk", label: "JWK" },
                        ]}
                    >
                        <OutputField
                            label="Public key"
                            value={format === "pem" ? keys.publicPem : keys.publicJwk}
                            rows={format === "pem" ? 8 : 10}
                            filename={format === "pem" ? "public.pem" : "public.jwk.json"}
                        />
                        <OutputField
                            label="Private key"
                            value={format === "pem" ? keys.privatePem : keys.privateJwk}
                            rows={format === "pem" ? 14 : 12}
                            filename={format === "pem" ? "private.pem" : "private.jwk.json"}
                        />
                        <Alert variant="warning" title="Keep the private key secret">
                            Keys were generated in this tab and are not stored anywhere. Copy or
                            download them now — they disappear when you leave the page.
                        </Alert>
                    </Tabs>
                ) : (
                    <p className="text-sm text-muted-foreground">
                        Public keys are exported as SPKI and private keys as PKCS#8, ready for
                        OpenSSL, Node.js and most libraries.
                    </p>
                )}
            </CardBody>
        </Card>
    );
}
