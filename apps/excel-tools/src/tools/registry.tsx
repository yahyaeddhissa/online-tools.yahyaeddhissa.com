import { Combine, FileJson, FileSpreadsheet, Table } from "lucide-react";
import { lazy, type ComponentType, type LazyExoticComponent } from "react";
import type { ToolMeta } from "@online-tools/ui";

export interface Tool extends ToolMeta {
    component: LazyExoticComponent<ComponentType>;
}

export const tools: Tool[] = [
    {
        slug: "excel-to-csv",
        name: "Excel to CSV",
        description:
            "Export any sheet from an Excel workbook as CSV, with a comma, semicolon or tab separator.",
        category: "Convert",
        icon: FileSpreadsheet,
        keywords: ["csv", "export", "comma", "semicolon", "tab", "text", "convert"],
        component: lazy(() => import("./excel-to-csv")),
    },
    {
        slug: "csv-to-excel",
        name: "CSV to Excel",
        description:
            "Turn pasted or uploaded CSV text into an .xlsx file with a bold, frozen header row.",
        category: "Convert",
        icon: Table,
        keywords: ["csv", "xlsx", "import", "spreadsheet", "paste", "convert"],
        component: lazy(() => import("./csv-to-excel")),
    },
    {
        slug: "excel-to-json",
        name: "Excel to JSON",
        description:
            "Convert a sheet into JSON objects keyed by its header row, or into plain arrays.",
        category: "Convert",
        icon: FileJson,
        keywords: ["json", "api", "objects", "array", "export", "convert", "developer"],
        component: lazy(() => import("./excel-to-json")),
    },
    {
        slug: "merge-excel",
        name: "Merge Excel Files",
        description:
            "Stack the first sheet of several workbooks into one, keeping a single header row.",
        category: "Organize",
        icon: Combine,
        keywords: ["merge", "combine", "join", "append", "consolidate", "stack", "workbooks"],
        component: lazy(() => import("./merge-excel")),
    },
];

export function getTool(slug: string) {
    return tools.find((t) => t.slug === slug);
}

export function relatedTools(slug: string, limit = 6) {
    const current = getTool(slug);
    if (!current) return [];
    const same = tools.filter((t) => t.category === current.category && t.slug !== slug);
    const others = tools.filter((t) => t.category !== current.category);
    return [...same, ...others].slice(0, limit);
}

export const toolHref = (tool: Pick<ToolMeta, "slug">) => `/tools/${tool.slug}`;
