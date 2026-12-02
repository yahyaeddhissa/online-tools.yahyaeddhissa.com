import { useEffect, useMemo, useRef, useState } from "react";
import { Ban, FileUp, Trash2 } from "lucide-react";
import {
    Alert,
    Badge,
    Button,
    Card,
    CardBody,
    CheckboxField,
    CopyButton,
    Field,
    FileDropzone,
    Input,
    Progress,
    formatBytes,
} from "@online-tools/ui";
import { bytesToHex } from "~/lib/bytes";
import { algorithms, formatDigest, getAlgorithm, hashFile } from "~/lib/hashes";

const defaults = ["md5", "sha1", "sha256", "sha512"];

interface Result {
    file: File;
    digests: Record<string, Uint8Array>;
}

export default function FileChecksum() {
    const [files, setFiles] = useState<File[]>([]);
    const [selected, setSelected] = useState<string[]>(defaults);
    const [results, setResults] = useState<Result[]>([]);
    const [progress, setProgress] = useState(0);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [expected, setExpected] = useState("");
    const abortRef = useRef<AbortController | null>(null);

    useEffect(() => {
        abortRef.current?.abort();
        if (files.length === 0 || selected.length === 0) {
            setResults([]);
            setBusy(false);
            return;
        }
        const controller = new AbortController();
        abortRef.current = controller;
        setBusy(true);
        setError("");
        setProgress(0);
        (async () => {
            const out: Result[] = [];
            for (const [i, file] of files.entries()) {
                const digests = await hashFile(
                    file,
                    selected,
                    (f) => setProgress((i + f) / files.length),
                    controller.signal,
                );
                out.push({ file, digests });
            }
            setResults(out);
            setBusy(false);
        })().catch((e) => {
            if (e?.name === "AbortError") return;
            setError(e instanceof Error ? e.message : "Could not read the file");
            setBusy(false);
        });
        return () => controller.abort();
    }, [files, selected]);

    const toggle = (id: string, on: boolean) =>
        setSelected((s) => (on ? [...s, id] : s.filter((x) => x !== id)));

    const matches = useMemo(() => {
        const needle = expected.trim().replace(/\s+/g, "");
        if (!needle) return null;
        const lower = needle.toLowerCase();
        const hits: { file: string; algorithm: string }[] = [];
        for (const r of results) {
            for (const [id, bytes] of Object.entries(r.digests)) {
                const candidates = [
                    bytesToHex(bytes),
                    formatDigest(bytes, "base64"),
                    formatDigest(bytes, "base64url"),
                ];
                if (candidates.some((c) => c === needle || c === lower)) {
                    hits.push({ file: r.file.name, algorithm: getAlgorithm(id).label });
                }
            }
        }
        return hits;
    }, [expected, results]);

    return (
        <Card>
            <CardBody>
                <FileDropzone
                    multiple
                    onFiles={(f) => setFiles((prev) => [...prev, ...f])}
                    title="Drop files here or click to browse"
                    description="Files stay on your device — they are read locally in chunks."
                    icon={<FileUp className="size-9" aria-hidden />}
                    compact={files.length > 0}
                />

                {files.length > 0 ? (
                    <ul className="grid gap-1.5 text-sm">
                        {files.map((f, i) => (
                            <li
                                key={`${f.name}-${i}`}
                                className="flex items-center justify-between gap-3 rounded-lg bg-muted/60 px-3 py-2"
                            >
                                <span className="truncate font-medium">{f.name}</span>
                                <span className="flex items-center gap-2 text-muted-foreground">
                                    {formatBytes(f.size)}
                                    <button
                                        type="button"
                                        aria-label={`Remove ${f.name}`}
                                        onClick={() =>
                                            setFiles((all) => all.filter((_, j) => j !== i))
                                        }
                                        className="grid size-6 cursor-pointer place-items-center rounded hover:bg-muted hover:text-destructive"
                                    >
                                        <Trash2 className="size-3.5" />
                                    </button>
                                </span>
                            </li>
                        ))}
                    </ul>
                ) : null}

                <fieldset className="grid gap-3">
                    <legend className="mb-1 text-sm font-medium">Algorithms</legend>
                    <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 sm:grid-cols-4">
                        {algorithms.map((a) => (
                            <CheckboxField
                                key={a.id}
                                label={a.label}
                                checked={selected.includes(a.id)}
                                onCheckedChange={(on) => toggle(a.id, on)}
                            />
                        ))}
                    </div>
                </fieldset>

                {busy ? (
                    <div className="grid gap-2">
                        <Progress value={progress * 100} label="Hashing progress" />
                        <div className="flex items-center justify-between text-sm text-muted-foreground">
                            <span>Hashing… {Math.round(progress * 100)}%</span>
                            <Button size="sm" variant="ghost" onClick={() => setFiles([])}>
                                <Ban className="size-4" /> Cancel
                            </Button>
                        </div>
                    </div>
                ) : null}

                {error ? <Alert variant="error">{error}</Alert> : null}

                {results.length > 0 && !busy ? (
                    <>
                        <div className="grid gap-4">
                            {results.map(({ file, digests }, i) => (
                                <div
                                    key={`${file.name}-${i}`}
                                    className="grid gap-2 rounded-lg border p-4"
                                >
                                    <h3 className="truncate text-sm font-semibold">{file.name}</h3>
                                    <dl className="grid gap-2">
                                        {selected.map((id) => {
                                            const digest = digests[id];
                                            if (!digest) return null;
                                            const hex = bytesToHex(digest);
                                            return (
                                                <div key={id} className="flex items-start gap-3">
                                                    <div className="grid min-w-0 flex-1 gap-0.5">
                                                        <dt className="text-xs font-medium text-muted-foreground">
                                                            {getAlgorithm(id).label}
                                                        </dt>
                                                        <dd className="font-mono text-sm break-all">
                                                            {hex}
                                                        </dd>
                                                    </div>
                                                    <CopyButton value={hex} variant="ghost" />
                                                </div>
                                            );
                                        })}
                                    </dl>
                                </div>
                            ))}
                        </div>

                        <Field
                            label="Verify against an expected checksum"
                            hint="Paste the checksum published by the file’s author (hex or Base64)."
                        >
                            {(id) => (
                                <Input
                                    id={id}
                                    value={expected}
                                    onChange={(e) => setExpected(e.target.value)}
                                    placeholder="e.g. ba7816bf8f01cfea414140de5dae2223…"
                                    className="font-mono"
                                />
                            )}
                        </Field>
                        {matches ? (
                            matches.length > 0 ? (
                                <Alert variant="success" title="Checksum matches">
                                    {matches.map((m) => (
                                        <Badge
                                            key={m.file + m.algorithm}
                                            tone="success"
                                            className="mr-1.5"
                                        >
                                            {m.algorithm} · {m.file}
                                        </Badge>
                                    ))}
                                </Alert>
                            ) : (
                                <Alert variant="error" title="No match">
                                    The expected checksum doesn’t equal any computed digest. The
                                    file may be corrupted or modified, or you may need to select the
                                    algorithm used by the publisher.
                                </Alert>
                            )
                        ) : null}
                    </>
                ) : null}
            </CardBody>
        </Card>
    );
}
