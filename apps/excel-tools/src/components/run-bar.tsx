import type { ReactNode } from "react";
import { AlertCircle } from "lucide-react";
import { Button, Progress } from "@online-tools/ui";

/** Footer for a tool: live summary on the left, primary action on the right. */
export function RunBar({
    summary,
    label,
    icon,
    onClick,
    disabled,
    running,
    progress,
    runningLabel = "Working…",
    error,
}: {
    summary?: ReactNode;
    label: string;
    icon?: ReactNode;
    onClick: () => void;
    disabled?: boolean;
    running?: boolean;
    progress?: number;
    runningLabel?: string;
    error?: string;
}) {
    return (
        <div className="grid gap-4 border-t pt-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <p className="text-sm text-muted-foreground" aria-live="polite">
                    {summary}
                </p>
                <Button
                    size="lg"
                    onClick={onClick}
                    disabled={disabled || running}
                    loading={running}
                >
                    {!running ? icon : null}
                    {running ? runningLabel : label}
                </Button>
            </div>
            {running && progress !== undefined && progress > 0 ? (
                <Progress value={progress * 100} label="Progress" />
            ) : null}
            {error ? (
                <p
                    role="alert"
                    className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive-soft p-3 text-sm"
                >
                    <AlertCircle className="size-4 shrink-0 text-destructive" aria-hidden />
                    {error}
                </p>
            ) : null}
        </div>
    );
}
