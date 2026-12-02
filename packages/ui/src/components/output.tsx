import { Check, Copy, Download } from "lucide-react";
import { useId, type ReactNode } from "react";
import { useCopyToClipboard } from "../hooks";
import { cn, downloadBlob } from "../lib/utils";
import { Button, type ButtonProps } from "./button";

export function CopyButton({
    value,
    label = "Copy",
    size = "sm",
    variant = "outline",
    className,
    disabled,
}: {
    value: string;
    label?: string;
    size?: ButtonProps["size"];
    variant?: ButtonProps["variant"];
    className?: string;
    disabled?: boolean;
}) {
    const { copied, copy } = useCopyToClipboard();
    return (
        <Button
            size={size}
            variant={variant}
            className={className}
            disabled={disabled || !value}
            onClick={() => copy(value)}
        >
            {copied ? (
                <Check className="size-4 text-success" aria-hidden />
            ) : (
                <Copy className="size-4" aria-hidden />
            )}
            <span aria-live="polite">{copied ? "Copied" : label}</span>
        </Button>
    );
}

/** Read-only result box with copy (and optional download) actions. */
export function OutputField({
    label,
    value,
    rows = 4,
    filename,
    mono = true,
    placeholder = "Result appears here",
    className,
    extraActions,
}: {
    label: ReactNode;
    value: string;
    rows?: number;
    filename?: string;
    mono?: boolean;
    placeholder?: string;
    className?: string;
    extraActions?: ReactNode;
}) {
    const id = useId();
    return (
        <div className={cn("grid gap-1.5", className)}>
            <div className="flex flex-wrap items-center justify-between gap-2">
                <label htmlFor={id} className="text-sm font-medium">
                    {label}
                </label>
                <div className="flex items-center gap-1.5">
                    {extraActions}
                    {filename ? (
                        <Button
                            size="sm"
                            variant="ghost"
                            disabled={!value}
                            onClick={() => downloadBlob(value, filename, "text/plain")}
                        >
                            <Download className="size-4" aria-hidden />
                            Download
                        </Button>
                    ) : null}
                    <CopyButton value={value} />
                </div>
            </div>
            <textarea
                id={id}
                readOnly
                rows={rows}
                value={value}
                placeholder={placeholder}
                spellCheck={false}
                onFocus={(e) => e.currentTarget.select()}
                className={cn(
                    "w-full resize-y rounded-lg border border-input bg-muted/50 px-3 py-2.5 text-sm break-all text-foreground placeholder:text-muted-foreground/70",
                    mono && "font-mono",
                )}
            />
        </div>
    );
}
