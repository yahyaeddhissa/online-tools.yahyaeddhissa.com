import type { ComponentProps, ReactNode } from "react";
import { AlertTriangle, CheckCircle2, Info, XCircle } from "lucide-react";
import { cn } from "../lib/utils";

export function Card({ className, ...props }: ComponentProps<"div">) {
    return <div className={cn("rounded-xl border bg-surface shadow-xs", className)} {...props} />;
}

export function CardHeader({
    title,
    description,
    action,
    className,
}: {
    title: ReactNode;
    description?: ReactNode;
    action?: ReactNode;
    className?: string;
}) {
    return (
        <div className={cn("flex items-start justify-between gap-4 border-b px-5 py-4", className)}>
            <div className="grid gap-0.5">
                <h2 className="text-base font-semibold">{title}</h2>
                {description ? (
                    <p className="text-sm text-muted-foreground">{description}</p>
                ) : null}
            </div>
            {action}
        </div>
    );
}

export function CardBody({ className, ...props }: ComponentProps<"div">) {
    return <div className={cn("grid gap-5 p-5", className)} {...props} />;
}

type Tone = "neutral" | "primary" | "success" | "warning" | "destructive";

const toneClasses: Record<Tone, string> = {
    neutral: "bg-muted text-muted-foreground",
    primary: "bg-primary-soft text-primary",
    success: "bg-success-soft text-success",
    warning: "bg-warning-soft text-warning",
    destructive: "bg-destructive-soft text-destructive",
};

export function Badge({
    tone = "neutral",
    className,
    ...props
}: ComponentProps<"span"> & { tone?: Tone }) {
    return (
        <span
            className={cn(
                "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium",
                toneClasses[tone],
                className,
            )}
            {...props}
        />
    );
}

const alertIcons = {
    info: Info,
    success: CheckCircle2,
    warning: AlertTriangle,
    error: XCircle,
};

const alertTones = {
    info: "border-primary/25 bg-primary-soft text-foreground [&>svg]:text-primary",
    success: "border-success/25 bg-success-soft text-foreground [&>svg]:text-success",
    warning: "border-warning/30 bg-warning-soft text-foreground [&>svg]:text-warning",
    error: "border-destructive/30 bg-destructive-soft text-foreground [&>svg]:text-destructive",
};

export function Alert({
    variant = "info",
    title,
    children,
    className,
}: {
    variant?: keyof typeof alertIcons;
    title?: ReactNode;
    children?: ReactNode;
    className?: string;
}) {
    const Icon = alertIcons[variant];
    return (
        <div
            role={variant === "error" ? "alert" : "status"}
            className={cn(
                "flex gap-3 rounded-lg border p-3 text-sm",
                alertTones[variant],
                className,
            )}
        >
            <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
            <div className="grid gap-0.5">
                {title ? <p className="font-medium">{title}</p> : null}
                {children ? <div className="text-muted-foreground">{children}</div> : null}
            </div>
        </div>
    );
}

export function Progress({ value, label }: { value: number; label?: string }) {
    const pct = Math.max(0, Math.min(100, value));
    return (
        <div
            role="progressbar"
            aria-valuenow={Math.round(pct)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={label}
            className="h-2 w-full overflow-hidden rounded-full bg-muted"
        >
            <div
                className="h-full rounded-full bg-primary transition-[width]"
                style={{ width: `${pct}%` }}
            />
        </div>
    );
}

export function Stat({ label, value }: { label: ReactNode; value: ReactNode }) {
    return (
        <div className="grid gap-0.5 rounded-lg bg-muted/60 px-3 py-2">
            <span className="text-xs text-muted-foreground">{label}</span>
            <span className="text-sm font-medium tabular-nums">{value}</span>
        </div>
    );
}
