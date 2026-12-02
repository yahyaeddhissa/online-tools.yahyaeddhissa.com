import { Button as AkButton } from "@ariakit/react";
import { UploadCloud } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import { cn } from "../lib/utils";

function matchesAccept(file: File, accept?: string) {
    if (!accept) return true;
    const rules = accept
        .split(",")
        .map((r) => r.trim().toLowerCase())
        .filter(Boolean);
    const name = file.name.toLowerCase();
    const type = file.type.toLowerCase();
    return rules.some((rule) => {
        if (rule.startsWith(".")) return name.endsWith(rule);
        if (rule.endsWith("/*")) return type.startsWith(rule.slice(0, -1));
        return type === rule;
    });
}

export function FileDropzone({
    onFiles,
    accept,
    multiple = false,
    title = "Drop files here or click to browse",
    description,
    icon,
    compact = false,
    disabled = false,
    className,
}: {
    onFiles: (files: File[]) => void;
    accept?: string;
    multiple?: boolean;
    title?: ReactNode;
    description?: ReactNode;
    icon?: ReactNode;
    compact?: boolean;
    disabled?: boolean;
    className?: string;
}) {
    const inputRef = useRef<HTMLInputElement>(null);
    const [dragging, setDragging] = useState(false);

    const handle = (list: FileList | null) => {
        if (!list || list.length === 0) return;
        const files = Array.from(list).filter((f) => matchesAccept(f, accept));
        if (files.length > 0) onFiles(multiple ? files : files.slice(0, 1));
    };

    return (
        <div
            onDragOver={(e) => {
                e.preventDefault();
                if (!disabled) setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                if (!disabled) handle(e.dataTransfer.files);
            }}
            className={className}
        >
            <input
                ref={inputRef}
                type="file"
                hidden
                accept={accept}
                multiple={multiple}
                disabled={disabled}
                onChange={(e) => {
                    handle(e.target.files);
                    e.target.value = "";
                }}
            />
            <AkButton
                disabled={disabled}
                onClick={() => inputRef.current?.click()}
                className={cn(
                    "flex w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-input bg-surface text-center transition-colors",
                    "hover:border-primary/60 hover:bg-primary-soft/50 disabled:cursor-not-allowed disabled:opacity-60",
                    compact ? "px-4 py-5" : "px-6 py-12",
                    dragging && "border-primary bg-primary-soft",
                )}
            >
                <span className="text-primary">
                    {icon ?? <UploadCloud className={compact ? "size-6" : "size-9"} aria-hidden />}
                </span>
                <span className="text-sm font-medium">{title}</span>
                {description ? (
                    <span className="text-xs text-muted-foreground">{description}</span>
                ) : null}
            </AkButton>
        </div>
    );
}
