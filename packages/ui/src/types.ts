import type { LucideIcon } from "lucide-react";

export interface ToolMeta {
    slug: string;
    name: string;
    description: string;
    category: string;
    icon: LucideIcon;
    keywords?: string[];
}

export interface FaqItem {
    question: string;
    answer: string;
}

export interface Feature {
    title: string;
    description: string;
    icon: LucideIcon;
}

export interface NavLink {
    label: string;
    href: string;
}

export interface FooterGroup {
    title: string;
    links: NavLink[];
}
