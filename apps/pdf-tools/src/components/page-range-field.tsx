import { useMemo } from "react";
import { Field, Input } from "@online-tools/ui";
import { describePages, parseOptionalPageSet, parsePageSet } from "~/lib/pdf";

/** Parses a page-range string against the page count, returning indices or an error. */
export function useParsedPages(value: string, total: number, optional = false) {
    return useMemo(() => {
        if (!value.trim() && !optional) return { pages: null as number[] | null, error: "" };
        try {
            const pages = optional
                ? parseOptionalPageSet(value, total)
                : parsePageSet(value, total);
            return { pages, error: "" };
        } catch (e) {
            return { pages: null, error: e instanceof Error ? e.message : "Invalid range" };
        }
    }, [value, total, optional]);
}

export function PageRangeField({
    label = "Pages",
    value,
    onChange,
    total,
    parsed,
    placeholder = "e.g. 1-3, 5, 8-",
    optionalHint,
}: {
    label?: string;
    value: string;
    onChange: (value: string) => void;
    total: number;
    parsed: { pages: number[] | null; error: string };
    placeholder?: string;
    /** Shown when the field is empty and empty means "all pages". */
    optionalHint?: string;
}) {
    const summary =
        parsed.pages && value.trim()
            ? `${parsed.pages.length} of ${total} pages selected: ${describePages(parsed.pages)}`
            : (optionalHint ??
                `Document has ${total} pages. Use commas and dashes, like 1-3, 5, 8-`);
    return (
        <Field label={label} error={parsed.error} hint={summary}>
            {(id) => (
                <Input
                    id={id}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder={placeholder}
                    autoComplete="off"
                    aria-invalid={parsed.error ? true : undefined}
                    className="font-mono"
                />
            )}
        </Field>
    );
}
