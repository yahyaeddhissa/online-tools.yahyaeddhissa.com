import { Checkbox, Radio, RadioGroup, RadioProvider } from "@ariakit/react";
import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "../lib/utils";

const controlBase =
    "w-full rounded-lg border border-input bg-surface px-3 text-sm text-foreground placeholder:text-muted-foreground/70 transition-colors " +
    "hover:border-muted-foreground/50 focus-visible:border-ring focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-ring " +
    "disabled:cursor-not-allowed disabled:opacity-60 read-only:bg-muted/50 aria-invalid:border-destructive";

export function Input({ className, ...props }: ComponentProps<"input">) {
    return <input className={cn(controlBase, "h-10", className)} {...props} />;
}

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
    return (
        <textarea
            spellCheck={false}
            className={cn(
                controlBase,
                "min-h-28 resize-y py-2.5 font-mono leading-relaxed",
                className,
            )}
            {...props}
        />
    );
}

export interface FieldProps {
    label: ReactNode;
    hint?: ReactNode;
    error?: ReactNode;
    className?: string;
    /** Receives the generated id so it can be set on the control. */
    children: (id: string) => ReactNode;
    action?: ReactNode;
}

export function Field({ label, hint, error, className, children, action }: FieldProps) {
    const id = useId();
    return (
        <div className={cn("grid gap-1.5", className)}>
            <div className="flex items-center justify-between gap-2">
                <label htmlFor={id} className="text-sm font-medium">
                    {label}
                </label>
                {action}
            </div>
            {children(id)}
            {error ? (
                <p role="alert" className="text-xs text-destructive">
                    {error}
                </p>
            ) : hint ? (
                <p className="text-xs text-muted-foreground">{hint}</p>
            ) : null}
        </div>
    );
}

export interface CheckboxFieldProps extends Omit<
    ComponentProps<typeof Checkbox>,
    "onChange" | "checked"
> {
    checked: boolean;
    onCheckedChange: (checked: boolean) => void;
    label: ReactNode;
    description?: ReactNode;
}

export function CheckboxField({
    checked,
    onCheckedChange,
    label,
    description,
    className,
    ...props
}: CheckboxFieldProps) {
    return (
        <label className={cn("group flex cursor-pointer items-start gap-3", className)}>
            <Checkbox
                checked={checked}
                onChange={(e) => onCheckedChange(e.target.checked)}
                className="peer sr-only"
                {...props}
            />
            <span
                aria-hidden
                className="mt-0.5 grid size-4.5 shrink-0 place-items-center rounded border border-input bg-surface text-transparent transition-colors peer-checked:border-primary peer-checked:bg-primary peer-checked:text-primary-foreground peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring"
            >
                <svg
                    viewBox="0 0 16 16"
                    className="size-3"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                >
                    <path d="m3.5 8.5 3 3 6-7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
            </span>
            <span className="grid text-sm">
                <span className="font-medium">{label}</span>
                {description ? (
                    <span className="text-xs text-muted-foreground">{description}</span>
                ) : null}
            </span>
        </label>
    );
}

export function Switch({
    checked,
    onCheckedChange,
    label,
    className,
}: {
    checked: boolean;
    onCheckedChange: (checked: boolean) => void;
    label: ReactNode;
    className?: string;
}) {
    return (
        <label
            className={cn("flex cursor-pointer items-center gap-3 text-sm font-medium", className)}
        >
            <Checkbox
                checked={checked}
                onChange={(e) => onCheckedChange(e.target.checked)}
                className="peer sr-only"
                render={<input role="switch" />}
            />
            <span
                aria-hidden
                className="relative h-5 w-9 shrink-0 rounded-full bg-input transition-colors peer-checked:bg-primary peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring after:absolute after:top-0.5 after:left-0.5 after:size-4 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:after:translate-x-4"
            />
            {label}
        </label>
    );
}

export interface SegmentedOption<T extends string> {
    value: T;
    label: ReactNode;
}

export function SegmentedControl<T extends string>({
    label,
    value,
    onChange,
    options,
    className,
}: {
    label?: ReactNode;
    value: T;
    onChange: (value: T) => void;
    options: SegmentedOption<T>[];
    className?: string;
}) {
    return (
        <RadioProvider value={value} setValue={(v) => onChange(v as T)}>
            <div className={cn("grid gap-1.5", className)}>
                {label ? <span className="text-sm font-medium">{label}</span> : null}
                <RadioGroup
                    aria-label={typeof label === "string" ? label : undefined}
                    className="inline-flex w-fit max-w-full flex-wrap gap-1 rounded-lg bg-muted p-1"
                >
                    {options.map((option) => (
                        <label key={option.value} className="cursor-pointer">
                            <Radio value={option.value} className="peer sr-only" />
                            <span className="block rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors peer-checked:bg-surface peer-checked:text-foreground peer-checked:shadow-sm peer-focus-visible:outline-2 peer-focus-visible:outline-ring hover:text-foreground">
                                {option.label}
                            </span>
                        </label>
                    ))}
                </RadioGroup>
            </div>
        </RadioProvider>
    );
}

export function Slider({
    label,
    value,
    onChange,
    min,
    max,
    step = 1,
    format = String,
    className,
}: {
    label: ReactNode;
    value: number;
    onChange: (value: number) => void;
    min: number;
    max: number;
    step?: number;
    format?: (value: number) => string;
    className?: string;
}) {
    const id = useId();
    return (
        <div className={cn("grid gap-2", className)}>
            <div className="flex items-center justify-between text-sm">
                <label htmlFor={id} className="font-medium">
                    {label}
                </label>
                <output htmlFor={id} className="font-mono text-muted-foreground tabular-nums">
                    {format(value)}
                </output>
            </div>
            <input
                id={id}
                type="range"
                min={min}
                max={max}
                step={step}
                value={value}
                onChange={(e) => onChange(Number(e.target.value))}
                className="h-2 w-full cursor-pointer accent-primary"
            />
        </div>
    );
}
