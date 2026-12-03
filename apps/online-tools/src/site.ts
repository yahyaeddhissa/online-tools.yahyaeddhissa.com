import { FileSpreadsheet, FileText, Hash, Sparkles, type LucideIcon } from "lucide-react";
import type { FooterGroup, NavLink } from "@online-tools/ui";

export interface Toolset {
    slug: string;
    index: string;
    name: string;
    category: string;
    description: string;
    toolCount: number;
    href: string;
    icon: LucideIcon;
    accentBorderClass: string;
    iconClass: string;
}

const appUrl = (slug: string) => `https://${slug}.yahyaeddhissa.com`;

export const brand = { name: "OnlineTools", href: "/", icon: Sparkles };

export const navLinks: NavLink[] = [
    { label: "Toolsets", href: "/#toolsets" },
    { label: "Our approach", href: "/#approach" },
    { label: "About Yahya", href: "https://yahyaeddhissa.com" },
];

export const toolsets: Toolset[] = [
    {
        slug: "pdf-tools",
        index: "01",
        name: "PDF Tools",
        category: "Documents",
        description: "Merge, split, organize, compress, and edit PDFs in your browser.",
        toolCount: 12,
        href: appUrl("pdf-tools"),
        icon: FileText,
        accentBorderClass: "border-t-rose-500",
        iconClass: "bg-rose-100 text-rose-800 dark:bg-rose-950/50 dark:text-rose-300",
    },
    {
        slug: "excel-tools",
        index: "02",
        name: "Excel Tools",
        category: "Spreadsheets",
        description: "Convert workbooks, join sheets, and move data between Excel, CSV, and JSON.",
        toolCount: 4,
        href: appUrl("excel-tools"),
        icon: FileSpreadsheet,
        accentBorderClass: "border-t-emerald-500",
        iconClass: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300",
    },
    {
        slug: "hash-tools",
        index: "03",
        name: "Hash Tools",
        category: "Developer utilities",
        description: "Hash, encode, encrypt, and generate passwords or keys on your device.",
        toolCount: 12,
        href: appUrl("hash-tools"),
        icon: Hash,
        accentBorderClass: "border-t-sky-500",
        iconClass: "bg-sky-100 text-sky-800 dark:bg-sky-950/50 dark:text-sky-300",
    },
];

export const footerGroups: FooterGroup[] = [
    {
        title: "Toolsets",
        links: toolsets.map((toolset) => ({ label: toolset.name, href: toolset.href })),
    },
];
