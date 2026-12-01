import { Tooltip as AkTooltip, TooltipAnchor, TooltipProvider } from "@ariakit/react";
import type { ReactElement, ReactNode } from "react";

export function Tooltip({ content, children }: { content: ReactNode; children: ReactElement }) {
    return (
        <TooltipProvider timeout={100}>
            <TooltipAnchor render={children} />
            <AkTooltip
                gutter={6}
                className="z-50 rounded-md bg-foreground px-2 py-1 text-xs font-medium text-background shadow-md"
            >
                {content}
            </AkTooltip>
        </TooltipProvider>
    );
}
