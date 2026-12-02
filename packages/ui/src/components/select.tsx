import {
    Select as AkSelect,
    SelectArrow,
    SelectItem,
    SelectItemCheck,
    SelectLabel,
    SelectPopover,
    SelectProvider,
} from "@ariakit/react";
import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "../lib/utils";

export interface SelectOption<T extends string = string> {
    value: T;
    label: ReactNode;
    description?: ReactNode;
}

export function Select<T extends string>({
    label,
    value,
    onChange,
    options,
    className,
    hint,
}: {
    label: ReactNode;
    value: T;
    onChange: (value: T) => void;
    options: SelectOption<T>[];
    className?: string;
    hint?: ReactNode;
}) {
    const selected = options.find((o) => o.value === value);
    return (
        <SelectProvider value={value} setValue={(v) => onChange(v as T)}>
            <div className={cn("grid gap-1.5", className)}>
                <SelectLabel className="text-sm font-medium">{label}</SelectLabel>
                <AkSelect className="flex h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-lg border border-input bg-surface px-3 text-left text-sm transition-colors hover:border-muted-foreground/50 aria-expanded:border-ring">
                    <span className="truncate">{selected?.label ?? value}</span>
                    <SelectArrow
                        render={<ChevronDown className="size-4 text-muted-foreground" />}
                    />
                </AkSelect>
                <SelectPopover
                    gutter={4}
                    sameWidth
                    portal
                    className="z-50 max-h-72 animate-pop-in overflow-auto rounded-lg border bg-surface p-1 text-sm shadow-lg"
                >
                    {options.map((option) => (
                        <SelectItem
                            key={option.value}
                            value={option.value}
                            className="flex cursor-pointer items-center justify-between gap-2 rounded-md px-2.5 py-2 data-active-item:bg-muted"
                        >
                            <span className="grid">
                                <span>{option.label}</span>
                                {option.description ? (
                                    <span className="text-xs text-muted-foreground">
                                        {option.description}
                                    </span>
                                ) : null}
                            </span>
                            <SelectItemCheck className="text-primary" />
                        </SelectItem>
                    ))}
                </SelectPopover>
                {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
            </div>
        </SelectProvider>
    );
}
