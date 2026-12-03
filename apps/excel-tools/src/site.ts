import { FileSpreadsheet, HardDrive, ShieldCheck, Sparkles, Wifi } from "lucide-react";
import type { FaqItem, Feature, NavLink } from "@online-tools/ui";

export const brand = { name: "ExcelTools", href: "/", icon: FileSpreadsheet };

export const navLinks: NavLink[] = [
    { label: "Tools", href: "/#tools" },
    { label: "Why ExcelTools", href: "/#why" },
    { label: "FAQ", href: "/#faq" },
];

export const features: Feature[] = [
    {
        title: "Your spreadsheets never leave your device",
        description:
            "Workbooks are opened and converted right in your browser. There is no upload and no server to receive them.",
        icon: ShieldCheck,
    },
    {
        title: "Works offline",
        description:
            "After the page loads, every tool keeps working without an internet connection.",
        icon: Wifi,
    },
    {
        title: "No limits, no sign-up",
        description:
            "No account, no daily quota and no watermarks. Only your device’s memory is the limit.",
        icon: Sparkles,
    },
    {
        title: "Fast on any device",
        description:
            "No waiting for uploads or downloads. Conversion starts as soon as the file is open.",
        icon: HardDrive,
    },
];

export const faq: FaqItem[] = [
    {
        question: "Are my spreadsheets uploaded anywhere?",
        answer: "No. Everything happens inside your browser using JavaScript. Your files are never sent to a server, and the site has no backend that could store them. You can confirm this in your browser’s network tab, or by switching to airplane mode after the page loads.",
    },
    {
        question: "Which file types are supported?",
        answer: "Excel tools read and write .xlsx and .xlsm workbooks. Older .xls files are not supported yet, so save them as .xlsx in Excel first. CSV to Excel accepts CSV text, either pasted or uploaded.",
    },
    {
        question: "Are formulas kept in the output?",
        answer: "CSV and JSON exports contain the values that formulas last calculated. Merged and created workbooks contain values, not formulas. Charts, pivot tables, images and cell styles are not carried over, apart from the bold header row.",
    },
    {
        question: "My CSV uses semicolons. Will it work?",
        answer: "Yes. Auto-detect looks at the first line and picks the separator that appears most often. You can also choose Comma, Semicolon or Tab yourself.",
    },
    {
        question: "Why does the CSV open with strange characters in some apps?",
        answer: "The CSV export starts with a UTF-8 byte order mark. Excel uses it to show accented and non-Latin text correctly. Most other apps ignore it.",
    },
    {
        question: "Does it work offline?",
        answer: "Yes. Once the page has loaded, you can disconnect from the internet and keep using the tools.",
    },
    {
        question: "Does it cost anything or require an account?",
        answer: "No. The tools are free and there is nothing to sign up for.",
    },
];
