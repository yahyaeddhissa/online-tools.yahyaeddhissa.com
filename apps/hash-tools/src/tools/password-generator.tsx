import { useCallback, useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { Badge, Button, Card, CardBody, CheckboxField, CopyButton, Slider } from "@online-tools/ui";
import { randomInt } from "~/lib/bytes";

const sets = {
    lower: "abcdefghijklmnopqrstuvwxyz",
    upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
    digits: "0123456789",
    symbols: "!@#$%^&*()-_=+[]{};:,.<>?/~",
} as const;

type SetKey = keyof typeof sets;

const ambiguous = /[Il1O0o|`'"]/g;

function strength(bits: number) {
    if (bits < 40) return { label: "Weak", tone: "destructive" as const };
    if (bits < 64) return { label: "Fair", tone: "warning" as const };
    if (bits < 100) return { label: "Strong", tone: "success" as const };
    return { label: "Very strong", tone: "success" as const };
}

export default function PasswordGenerator() {
    const [length, setLength] = useState(20);
    const [count, setCount] = useState(1);
    const [enabled, setEnabled] = useState<Record<SetKey, boolean>>({
        lower: true,
        upper: true,
        digits: true,
        symbols: true,
    });
    const [noAmbiguous, setNoAmbiguous] = useState(false);
    const [passwords, setPasswords] = useState<string[]>([]);

    const pools = (Object.keys(sets) as SetKey[])
        .filter((k) => enabled[k])
        .map((k) => (noAmbiguous ? sets[k].replace(ambiguous, "") : sets[k]));
    const alphabet = pools.join("");
    const bits = alphabet ? Math.floor(length * Math.log2(alphabet.length)) : 0;
    const rating = strength(bits);

    const generate = useCallback(() => {
        if (pools.length === 0) {
            setPasswords([]);
            return;
        }
        const make = () => {
            // Guarantee at least one character from each selected set, then shuffle.
            const chars = pools.map((p) => p[randomInt(p.length)]!);
            while (chars.length < length) chars.push(alphabet[randomInt(alphabet.length)]!);
            for (let i = chars.length - 1; i > 0; i--) {
                const j = randomInt(i + 1);
                [chars[i], chars[j]] = [chars[j]!, chars[i]!];
            }
            return chars.slice(0, Math.max(length, pools.length)).join("");
        };
        setPasswords(Array.from({ length: count }, make));
    }, [length, count, enabled, noAmbiguous]);

    useEffect(generate, [generate]);

    const setKey = (key: SetKey, on: boolean) => {
        // Keep at least one character set enabled.
        if (!on && Object.values(enabled).filter(Boolean).length === 1) return;
        setEnabled((e) => ({ ...e, [key]: on }));
    };

    return (
        <Card>
            <CardBody>
                <div className="grid gap-3">
                    {passwords.map((pw, i) => (
                        <div
                            key={i}
                            className="flex items-center gap-2 rounded-lg border bg-muted/50 p-2 pl-4"
                        >
                            <output className="min-w-0 flex-1 font-mono text-lg break-all select-all">
                                {pw}
                            </output>
                            <CopyButton value={pw} />
                        </div>
                    ))}
                    {passwords.length === 0 ? (
                        <div className="h-14 rounded-lg border bg-muted/50" />
                    ) : null}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-sm">
                        <Badge tone={rating.tone}>{rating.label}</Badge>
                        <span className="text-muted-foreground">~{bits} bits of entropy</span>
                    </div>
                    <Button onClick={generate}>
                        <RefreshCw className="size-4" /> Generate new
                    </Button>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                    <Slider label="Length" min={6} max={128} value={length} onChange={setLength} />
                    <Slider label="How many" min={1} max={10} value={count} onChange={setCount} />
                </div>

                <fieldset className="grid gap-3">
                    <legend className="mb-1 text-sm font-medium">Characters</legend>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                        <CheckboxField
                            label="Lowercase"
                            description="a–z"
                            checked={enabled.lower}
                            onCheckedChange={(v) => setKey("lower", v)}
                        />
                        <CheckboxField
                            label="Uppercase"
                            description="A–Z"
                            checked={enabled.upper}
                            onCheckedChange={(v) => setKey("upper", v)}
                        />
                        <CheckboxField
                            label="Digits"
                            description="0–9"
                            checked={enabled.digits}
                            onCheckedChange={(v) => setKey("digits", v)}
                        />
                        <CheckboxField
                            label="Symbols"
                            description="!@#$…"
                            checked={enabled.symbols}
                            onCheckedChange={(v) => setKey("symbols", v)}
                        />
                    </div>
                    <CheckboxField
                        label="Avoid look-alike characters"
                        description="Excludes I, l, 1, O, 0, o and similar"
                        checked={noAmbiguous}
                        onCheckedChange={setNoAmbiguous}
                    />
                </fieldset>
            </CardBody>
        </Card>
    );
}
