import { Tab, TabList, TabPanel, TabProvider } from "@ariakit/react";
import { useId, type ReactNode } from "react";
import { cn } from "../lib/utils";

export interface TabItem<T extends string> {
    value: T;
    label: ReactNode;
    icon?: ReactNode;
}

/** Controlled tabs; `children` is the panel for the active tab. */
export function Tabs<T extends string>({
    value,
    onChange,
    items,
    children,
    className,
    label,
}: {
    value: T;
    onChange: (value: T) => void;
    items: TabItem<T>[];
    children?: ReactNode;
    className?: string;
    label?: string;
}) {
    const uid = useId();
    const idFor = (v: string) => `${uid}-${v}`;
    return (
        <TabProvider selectedId={idFor(value)} setSelectedId={(id) => {
            const next = items.find((i) => idFor(i.value) === id);
            if (next) onChange(next.value);
        }}>
            <div className={cn("grid gap-4", className)}>
                <TabList
                    aria-label={label}
                    className="flex w-full gap-1 overflow-x-auto border-b"
                >
                    {items.map((item) => (
                        <Tab
                            key={item.value}
                            id={idFor(item.value)}
                            className="relative -mb-px inline-flex cursor-pointer items-center gap-2 border-b-2 border-transparent px-3 py-2 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground aria-selected:border-primary aria-selected:text-foreground"
                        >
                            {item.icon}
                            {item.label}
                        </Tab>
                    ))}
                </TabList>
                {children !== undefined ? (
                    <TabPanel tabId={idFor(value)} className="grid gap-4">
                        {children}
                    </TabPanel>
                ) : null}
            </div>
        </TabProvider>
    );
}
