import { Combine } from "lucide-react";
import { lazy, type ComponentType, type LazyExoticComponent } from "react";
import type { ToolMeta } from "@online-tools/ui";

export interface Tool extends ToolMeta {
    component: LazyExoticComponent<ComponentType>;
}

export const tools: Tool[] = [
    {
        slug: "merge-pdf",
        name: "Merge PDF",
        description: "Combine several PDF files into one document. Drag to reorder before merging.",
        category: "Organize",
        icon: Combine,
        keywords: ["merge", "combine", "join", "concatenate", "append", "pdf"],
        component: lazy(() => import("./merge-pdf")),
    },
];

export function getTool(slug: string) {
    return tools.find((t) => t.slug === slug);
}

export function relatedTools(slug: string, limit = 6) {
    return tools.filter((t) => t.slug !== slug).slice(0, limit);
}

export const toolHref = (tool: Pick<ToolMeta, "slug">) => `/tools/${tool.slug}`;
