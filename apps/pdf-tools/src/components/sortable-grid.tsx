import { useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@online-tools/ui";

/** Grid whose cells can be reordered by drag and drop (arrows cover keyboard use). */
export function SortableGrid<T extends { id: string }>({
    items,
    onMove,
    renderItem,
    className = "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4",
}: {
    items: T[];
    onMove: (from: number, to: number) => void;
    renderItem: (item: T, index: number) => ReactNode;
    className?: string;
}) {
    const [dragId, setDragId] = useState<string | null>(null);
    const [overId, setOverId] = useState<string | null>(null);

    return (
        <ol className={cn("grid gap-4", className)}>
            {items.map((item, index) => (
                <li
                    key={item.id}
                    draggable
                    onDragStart={(e) => {
                        setDragId(item.id);
                        e.dataTransfer.effectAllowed = "move";
                        e.dataTransfer.setData("text/plain", item.id);
                    }}
                    onDragOver={(e) => {
                        if (!dragId) return;
                        e.preventDefault();
                        setOverId(item.id);
                    }}
                    onDrop={(e) => {
                        e.preventDefault();
                        const from = items.findIndex((i) => i.id === dragId);
                        if (from >= 0) onMove(from, index);
                        setDragId(null);
                        setOverId(null);
                    }}
                    onDragEnd={() => {
                        setDragId(null);
                        setOverId(null);
                    }}
                    className={cn(
                        "relative flex flex-col overflow-hidden rounded-xl border bg-surface shadow-xs transition",
                        dragId === item.id && "opacity-40",
                        overId === item.id && dragId !== item.id && "ring-2 ring-primary",
                    )}
                >
                    {renderItem(item, index)}
                </li>
            ))}
        </ol>
    );
}

const iconButton =
    "grid size-7 cursor-pointer place-items-center rounded-md border hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40";

export function MoveButtons({
    index,
    count,
    label,
    onMove,
}: {
    index: number;
    count: number;
    label: string;
    onMove: (from: number, to: number) => void;
}) {
    return (
        <div className="flex gap-1">
            <button
                type="button"
                onClick={() => onMove(index, index - 1)}
                disabled={index === 0}
                aria-label={`Move ${label} earlier`}
                className={iconButton}
            >
                <ChevronLeft className="size-4" aria-hidden />
            </button>
            <button
                type="button"
                onClick={() => onMove(index, index + 1)}
                disabled={index === count - 1}
                aria-label={`Move ${label} later`}
                className={iconButton}
            >
                <ChevronRight className="size-4" aria-hidden />
            </button>
        </div>
    );
}

/** Small round button for corners of a card. */
export function OverlayButton({
    label,
    onClick,
    danger,
    className,
    children,
}: {
    label: string;
    onClick: () => void;
    danger?: boolean;
    className?: string;
    children: ReactNode;
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            aria-label={label}
            title={label}
            className={cn(
                "grid size-7 cursor-pointer place-items-center rounded-full bg-foreground/85 text-background transition-colors",
                danger ? "hover:bg-destructive" : "hover:bg-primary",
                className,
            )}
        >
            {children}
        </button>
    );
}

/** Reorders a list by moving one entry. */
export function moveItem<T>(list: T[], from: number, to: number) {
    if (from === to || to < 0 || to >= list.length) return list;
    const next = [...list];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved!);
    return next;
}
