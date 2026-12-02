import { useState } from "react";
import { Download, FileLock2, LockKeyhole, LockKeyholeOpen } from "lucide-react";
import {
    Alert,
    Button,
    Card,
    CardBody,
    Field,
    FileDropzone,
    OutputField,
    SegmentedControl,
    Tabs,
    Textarea,
    downloadBlob,
    formatBytes,
} from "@online-tools/ui";
import { PasswordInput } from "~/components/password-input";
import {
    decryptBytes,
    decryptText,
    encryptBytes,
    encryptText,
    PBKDF2_ITERATIONS,
} from "~/lib/crypto";

type Direction = "encrypt" | "decrypt";
type Source = "text" | "file";

export default function AesEncryption() {
    const [direction, setDirection] = useState<Direction>("encrypt");
    const [source, setSource] = useState<Source>("text");
    const [passphrase, setPassphrase] = useState("");
    const [input, setInput] = useState("");
    const [file, setFile] = useState<File | null>(null);
    const [output, setOutput] = useState("");
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [done, setDone] = useState("");

    const reset = () => {
        setOutput("");
        setError("");
        setDone("");
    };

    const canRun = passphrase.length > 0 && (source === "text" ? input.length > 0 : file !== null);

    const run = async () => {
        reset();
        setBusy(true);
        try {
            if (source === "text") {
                setOutput(
                    direction === "encrypt"
                        ? await encryptText(input, passphrase)
                        : await decryptText(input.trim(), passphrase),
                );
            } else if (file) {
                const data = new Uint8Array(await file.arrayBuffer());
                if (direction === "encrypt") {
                    downloadBlob(
                        await encryptBytes(data, passphrase),
                        `${file.name}.enc`,
                        "application/octet-stream",
                    );
                    setDone(`Encrypted file saved as ${file.name}.enc`);
                } else {
                    const plain = await decryptBytes(data, passphrase);
                    const name = file.name.replace(/\.enc$/i, "") || "decrypted";
                    downloadBlob(
                        plain,
                        name === file.name ? `${name}.dec` : name,
                        "application/octet-stream",
                    );
                    setDone(`Decrypted file saved as ${name === file.name ? `${name}.dec` : name}`);
                }
            }
        } catch (e) {
            setError(e instanceof Error ? e.message : "Something went wrong");
        } finally {
            setBusy(false);
        }
    };

    const encrypting = direction === "encrypt";

    return (
        <Card>
            <CardBody>
                <Tabs
                    label="Mode"
                    value={direction}
                    onChange={(v) => {
                        setDirection(v);
                        reset();
                    }}
                    items={[
                        {
                            value: "encrypt",
                            label: "Encrypt",
                            icon: <LockKeyhole className="size-4" />,
                        },
                        {
                            value: "decrypt",
                            label: "Decrypt",
                            icon: <LockKeyholeOpen className="size-4" />,
                        },
                    ]}
                >
                    <SegmentedControl
                        label="Input"
                        value={source}
                        onChange={(v) => {
                            setSource(v);
                            reset();
                        }}
                        options={[
                            { value: "text", label: "Text" },
                            { value: "file", label: "File" },
                        ]}
                    />

                    {source === "text" ? (
                        <Field label={encrypting ? "Text to encrypt" : "Encrypted text (Base64)"}>
                            {(id) => (
                                <Textarea
                                    id={id}
                                    rows={6}
                                    value={input}
                                    onChange={(e) => {
                                        setInput(e.target.value);
                                        reset();
                                    }}
                                    placeholder={
                                        encrypting
                                            ? "Your secret message…"
                                            : "Paste the Base64 payload…"
                                    }
                                />
                            )}
                        </Field>
                    ) : (
                        <div className="grid gap-2">
                            <FileDropzone
                                onFiles={([f]) => {
                                    setFile(f ?? null);
                                    reset();
                                }}
                                title={file ? file.name : `Drop a file to ${direction}`}
                                description={file ? formatBytes(file.size) : undefined}
                                icon={<FileLock2 className="size-8" aria-hidden />}
                                compact
                            />
                        </div>
                    )}

                    <PasswordInput
                        label="Passphrase"
                        value={passphrase}
                        onChange={(e) => {
                            setPassphrase(e.target.value);
                            reset();
                        }}
                        placeholder="Choose a strong passphrase"
                        hint={
                            encrypting
                                ? "There is no way to recover your data if you forget this passphrase."
                                : "Must match the passphrase used to encrypt."
                        }
                    />

                    <div>
                        <Button onClick={run} loading={busy} disabled={!canRun} size="lg">
                            {source === "file" ? (
                                <Download className="size-4" />
                            ) : encrypting ? (
                                <LockKeyhole className="size-4" />
                            ) : (
                                <LockKeyholeOpen className="size-4" />
                            )}
                            {encrypting ? "Encrypt" : "Decrypt"}
                            {source === "file" ? " & download" : ""}
                        </Button>
                    </div>

                    {error ? <Alert variant="error">{error}</Alert> : null}
                    {done ? <Alert variant="success">{done}</Alert> : null}
                    {source === "text" && output ? (
                        <OutputField
                            label={encrypting ? "Encrypted (Base64)" : "Decrypted text"}
                            value={output}
                            rows={6}
                            filename={encrypting ? "encrypted.txt" : "decrypted.txt"}
                            mono={encrypting}
                        />
                    ) : null}
                </Tabs>

                <p className="text-xs text-muted-foreground">
                    AES-256-GCM with a key derived via PBKDF2-SHA-256 (
                    {PBKDF2_ITERATIONS.toLocaleString()} iterations), a random 16-byte salt and
                    12-byte IV per message.
                </p>
            </CardBody>
        </Card>
    );
}
