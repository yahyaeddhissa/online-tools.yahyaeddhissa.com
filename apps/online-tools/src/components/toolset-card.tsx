import { ArrowUpRight } from "lucide-react";
import { Link } from "@online-tools/ui";
import type { Toolset } from "~/site";

export function ToolsetCard({
    toolset,
    animationDelay,
}: {
    toolset: Toolset;
    animationDelay: string;
}) {
    const Icon = toolset.icon;

    return (
        <Link
            href={toolset.href}
            style={{ animationDelay }}
            className={`group grid min-h-72 grid-rows-[auto_1fr_auto] gap-7 rounded-lg border border-border border-t-2 bg-surface p-6 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:shadow-md ${toolset.accentBorderClass} animate-fade-in`}
        >
            <div className="flex items-start justify-between">
                <span className={`grid size-12 place-items-center rounded-lg ${toolset.iconClass}`}>
                    <Icon className="size-6" aria-hidden />
                </span>
                <span className="font-mono text-xs text-muted-foreground">{toolset.index}</span>
            </div>
            <div className="grid content-start gap-3">
                <p className="font-mono text-xs text-muted-foreground">
                    {toolset.category} / {toolset.toolCount} tools
                </p>
                <h3 className="text-2xl font-semibold">{toolset.name}</h3>
                <p className="text-sm leading-6 text-muted-foreground">{toolset.description}</p>
            </div>
            <div className="flex items-center justify-between border-t pt-4 text-sm font-medium">
                <span>Explore toolset</span>
                <span className="grid size-9 place-items-center rounded-full border transition-colors group-hover:bg-foreground group-hover:text-background">
                    <ArrowUpRight className="size-4" aria-hidden />
                </span>
            </div>
        </Link>
    );
}
