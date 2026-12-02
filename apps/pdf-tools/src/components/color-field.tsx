import { Field } from "@online-tools/ui";

export function ColorField({
    label,
    value,
    onChange,
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
}) {
    return (
        <Field label={label}>
            {(id) => (
                <div className="flex h-10 items-center gap-3 rounded-lg border border-input bg-surface px-2">
                    <input
                        id={id}
                        type="color"
                        value={value}
                        onChange={(e) => onChange(e.target.value)}
                        className="size-7 cursor-pointer rounded border-0 bg-transparent p-0"
                    />
                    <span className="font-mono text-sm text-muted-foreground uppercase">
                        {value}
                    </span>
                </div>
            )}
        </Field>
    );
}
