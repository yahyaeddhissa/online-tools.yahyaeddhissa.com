import { useState } from "react";
import { CheckCircle2, Lock, ShieldCheck, XCircle } from "lucide-react";
import {
    Alert,
    Button,
    Card,
    CardBody,
    Field,
    OutputField,
    Select,
    Slider,
    Tabs,
    Textarea,
} from "@online-tools/ui";
import { PasswordInput } from "~/components/password-input";
import {
    defaultParams,
    hashPassword,
    passwordAlgorithms,
    verifyPassword,
    type HashParams,
    type PasswordAlgorithm,
} from "~/lib/passwords";

type Mode = "hash" | "verify";

const algorithmOptions = passwordAlgorithms.map((a) => ({
    value: a.value,
    label: a.label,
    description: a.description,
}));

export default function PasswordHash() {
    const [mode, setMode] = useState<Mode>("hash");
    const [password, setPassword] = useState("");
    const [algorithm, setAlgorithm] = useState<PasswordAlgorithm>("argon2id");
    const [params, setParams] = useState<HashParams>(defaultParams);
    const [encoded, setEncoded] = useState("");
    const [output, setOutput] = useState("");
    const [verdict, setVerdict] = useState<boolean | null>(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");

    const set = <K extends keyof HashParams>(key: K, value: HashParams[K]) =>
        setParams((p) => ({ ...p, [key]: value }));

    const run = async () => {
        setBusy(true);
        setError("");
        setVerdict(null);
        try {
            if (mode === "hash") setOutput(await hashPassword(password, algorithm, params));
            else setVerdict(await verifyPassword(password, encoded));
        } catch (e) {
            setError(e instanceof Error ? e.message : "Something went wrong");
        } finally {
            setBusy(false);
        }
    };

    const disabled = mode === "hash" ? !password : !password || !encoded.trim();

    return (
        <Card>
            <CardBody>
                <Tabs
                    label="Mode"
                    value={mode}
                    onChange={(v) => {
                        setMode(v);
                        setError("");
                        setVerdict(null);
                    }}
                    items={[
                        { value: "hash", label: "Hash", icon: <Lock className="size-4" /> },
                        {
                            value: "verify",
                            label: "Verify",
                            icon: <ShieldCheck className="size-4" />,
                        },
                    ]}
                >
                    <PasswordInput
                        label="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Password"
                    />

                    {mode === "hash" ? (
                        <>
                            <Select
                                label="Algorithm"
                                value={algorithm}
                                onChange={setAlgorithm}
                                options={algorithmOptions}
                            />
                            <div className="grid gap-4 rounded-lg bg-muted/50 p-4 sm:grid-cols-2">
                                {algorithm === "bcrypt" && (
                                    <Slider
                                        label="Cost factor"
                                        min={4}
                                        max={15}
                                        value={params.bcryptRounds}
                                        onChange={(v) => set("bcryptRounds", v)}
                                        format={(v) => `${v} (2^${v} rounds)`}
                                    />
                                )}
                                {algorithm === "argon2id" && (
                                    <>
                                        <Slider
                                            label="Memory"
                                            min={1024}
                                            max={131072}
                                            step={1024}
                                            value={params.argon2MemoryKiB}
                                            onChange={(v) => set("argon2MemoryKiB", v)}
                                            format={(v) => `${Math.round(v / 1024)} MiB`}
                                        />
                                        <Slider
                                            label="Iterations"
                                            min={1}
                                            max={10}
                                            value={params.argon2Iterations}
                                            onChange={(v) => set("argon2Iterations", v)}
                                        />
                                        <Slider
                                            label="Parallelism"
                                            min={1}
                                            max={8}
                                            value={params.argon2Parallelism}
                                            onChange={(v) => set("argon2Parallelism", v)}
                                        />
                                    </>
                                )}
                                {algorithm === "scrypt" && (
                                    <Slider
                                        label="CPU/memory cost (N)"
                                        min={10}
                                        max={18}
                                        value={params.scryptLogN}
                                        onChange={(v) => set("scryptLogN", v)}
                                        format={(v) => `2^${v} = ${(2 ** v).toLocaleString()}`}
                                    />
                                )}
                                {algorithm === "pbkdf2" && (
                                    <Slider
                                        label="Iterations"
                                        min={10000}
                                        max={2000000}
                                        step={10000}
                                        value={params.pbkdf2Iterations}
                                        onChange={(v) => set("pbkdf2Iterations", v)}
                                        format={(v) => v.toLocaleString()}
                                    />
                                )}
                            </div>
                        </>
                    ) : (
                        <Field
                            label="Hash to verify against"
                            hint="bcrypt, Argon2id, scrypt and PBKDF2 hashes from this tool are supported."
                        >
                            {(id) => (
                                <Textarea
                                    id={id}
                                    rows={3}
                                    value={encoded}
                                    onChange={(e) => {
                                        setEncoded(e.target.value);
                                        setVerdict(null);
                                    }}
                                    placeholder="$argon2id$v=19$m=19456,t=2,p=1$…"
                                />
                            )}
                        </Field>
                    )}

                    <div>
                        <Button size="lg" onClick={run} loading={busy} disabled={disabled}>
                            {mode === "hash" ? "Generate hash" : "Verify password"}
                        </Button>
                    </div>

                    {error ? <Alert variant="error">{error}</Alert> : null}
                    {mode === "hash" && output ? (
                        <OutputField label="Password hash" value={output} rows={3} />
                    ) : null}
                    {mode === "verify" && verdict !== null ? (
                        verdict ? (
                            <Alert variant="success" title="Password matches">
                                <span className="inline-flex items-center gap-1.5">
                                    <CheckCircle2 className="size-4" /> The password produces this
                                    hash.
                                </span>
                            </Alert>
                        ) : (
                            <Alert variant="error" title="Password does not match">
                                <span className="inline-flex items-center gap-1.5">
                                    <XCircle className="size-4" /> This password does not produce
                                    the given hash.
                                </span>
                            </Alert>
                        )
                    ) : null}
                </Tabs>
                <p className="text-xs text-muted-foreground">
                    Higher cost settings are slower by design. Salts are random and embedded in the
                    output. Heavy settings may briefly slow your browser.
                </p>
            </CardBody>
        </Card>
    );
}
