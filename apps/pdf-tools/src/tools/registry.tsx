import {
    Combine,
    FileImage,
    FileOutput,
    FileText,
    Hash,
    Images,
    LayoutGrid,
    Minimize2,
    RotateCw,
    Scissors,
    Stamp,
    Tags,
} from "lucide-react";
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
        keywords: ["merge", "combine", "join", "concatenate", "append"],
        component: lazy(() => import("./merge-pdf")),
    },
    {
        slug: "split-pdf",
        name: "Split PDF",
        description: "Cut a PDF into several files by page ranges, every N pages, or page by page.",
        category: "Organize",
        icon: Scissors,
        keywords: ["split", "divide", "separate", "cut", "ranges", "zip"],
        component: lazy(() => import("./split-pdf")),
    },
    {
        slug: "organize-pdf",
        name: "Organize Pages",
        description: "Reorder, rotate and delete pages visually with a thumbnail grid.",
        category: "Organize",
        icon: LayoutGrid,
        keywords: ["reorder", "rearrange", "sort", "rotate", "delete", "pages", "thumbnails"],
        component: lazy(() => import("./organize-pdf")),
    },
    {
        slug: "extract-pages",
        name: "Extract or Delete Pages",
        description: "Keep only the pages you need, or remove the ones you don’t, by page range.",
        category: "Organize",
        icon: FileOutput,
        keywords: ["extract", "delete", "remove", "select", "pages", "trim"],
        component: lazy(() => import("./extract-pages")),
    },
    {
        slug: "rotate-pdf",
        name: "Rotate PDF",
        description: "Turn all pages, odd or even pages, or a custom selection by 90° or 180°.",
        category: "Organize",
        icon: RotateCw,
        keywords: ["rotate", "turn", "flip", "orientation", "landscape", "portrait"],
        component: lazy(() => import("./rotate-pdf")),
    },
    {
        slug: "images-to-pdf",
        name: "Images to PDF",
        description:
            "Turn JPG, PNG, WebP and other images into a PDF with your choice of page size.",
        category: "Convert",
        icon: FileImage,
        keywords: ["image", "jpg", "jpeg", "png", "webp", "photo", "scan", "convert"],
        component: lazy(() => import("./images-to-pdf")),
    },
    {
        slug: "pdf-to-images",
        name: "PDF to Images",
        description: "Save PDF pages as PNG, JPG or WebP images at the resolution you need.",
        category: "Convert",
        icon: Images,
        keywords: ["image", "jpg", "png", "webp", "export", "screenshot", "convert"],
        component: lazy(() => import("./pdf-to-images")),
    },
    {
        slug: "pdf-to-text",
        name: "PDF to Text",
        description: "Extract the text from a PDF to copy it or save it as a .txt file.",
        category: "Convert",
        icon: FileText,
        keywords: ["text", "extract", "copy", "txt", "words", "ocr"],
        component: lazy(() => import("./pdf-to-text")),
    },
    {
        slug: "compress-pdf",
        name: "Compress PDF",
        description: "Make a PDF smaller, with a quick optimize or strong image-based compression.",
        category: "Optimize",
        icon: Minimize2,
        keywords: ["compress", "reduce", "shrink", "size", "optimize", "smaller", "email"],
        component: lazy(() => import("./compress-pdf")),
    },
    {
        slug: "add-page-numbers",
        name: "Add Page Numbers",
        description: "Number your pages with custom position, format, start value and style.",
        category: "Edit",
        icon: Hash,
        keywords: ["page numbers", "numbering", "footer", "header", "pagination"],
        component: lazy(() => import("./add-page-numbers")),
    },
    {
        slug: "watermark-pdf",
        name: "Add Watermark",
        description: "Stamp text such as “Confidential” across your pages, single or repeated.",
        category: "Edit",
        icon: Stamp,
        keywords: ["watermark", "stamp", "confidential", "draft", "text", "overlay"],
        component: lazy(() => import("./watermark-pdf")),
    },
    {
        slug: "edit-metadata",
        name: "Edit Metadata",
        description: "View and change a PDF’s title, author, subject and keywords, or clear them.",
        category: "Edit",
        icon: Tags,
        keywords: ["metadata", "properties", "title", "author", "keywords", "privacy", "info"],
        component: lazy(() => import("./edit-metadata")),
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
