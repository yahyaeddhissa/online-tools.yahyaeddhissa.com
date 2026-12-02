import { Eye, EyeOff } from "lucide-react";
import { useState, type ComponentProps } from "react";
import { Field, Input } from "@online-tools/ui";

export function PasswordInput({
    label,
    hint,
    error,
    ...props
}: Omit<ComponentProps<typeof Input>, "type" | "id"> & {
    label: string;
    hint?: string;
    error?: string;
}) {
    const [visible, setVisible] = useState(false);
    return (
        <Field label={label} hint={hint} error={error}>
            {(id) => (
                <div className="relative">
                    <Input
                        id={id}
                        type={visible ? "text" : "password"}
                        autoComplete="off"
                        spellCheck={false}
                        className="pr-10 font-mono"
                        {...props}
                    />
                    <button
                        type="button"
                        onClick={() => setVisible((v) => !v)}
                        aria-label={visible ? "Hide value" : "Show value"}
                        aria-pressed={visible}
                        className="absolute top-1/2 right-1.5 grid size-7 -translate-y-1/2 cursor-pointer place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
                    >
                        {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </button>
                </div>
            )}
        </Field>
    );
}
