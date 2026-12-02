import type { ReactNode } from "react";
import { CheckCircle2, Download, RotateCcw } from "lucide-react";
import { Button, downloadBlob } from "@online-tools/ui";

export function ResultPanel({
    title,
    details,
    blob,
    filename,
    onReset,
    resetLabel = "Start over",
    children,
}: {
    title: string;
    details?: ReactNode;
    blob: Blob;
    filename: string;
    onReset: () => void;
    resetLabel?: string;
    children?: ReactNode;
}) {
    return (
        <div
            role="status"
            className="grid gap-4 rounded-xl border border-success/30 bg-success-soft p-4"
        >
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <CheckCircle2 className="size-8 shrink-0 text-success" aria-hidden />
                    <div>
                        <p className="font-semibold">{title}</p>
                        {details ? (
                            <p className="text-sm text-muted-foreground">{details}</p>
                        ) : null}
                    </div>
                </div>
                <div className="flex flex-wrap gap-2">
                    <Button size="lg" onClick={() => downloadBlob(blob, filename)} autoFocus>
                        <Download className="size-4" aria-hidden /> Download
                    </Button>
                    <Button size="lg" variant="outline" onClick={onReset}>
                        <RotateCcw className="size-4" aria-hidden /> {resetLabel}
                    </Button>
                </div>
            </div>
            {children}
        </div>
    );
}
