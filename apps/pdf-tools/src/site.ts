import { FileText, HardDrive, ShieldCheck, Sparkles, Wifi } from "lucide-react";
import type { FaqItem, Feature, NavLink } from "@online-tools/ui";

export const brand = { name: "PDFTools", href: "/", icon: FileText };

export const navLinks: NavLink[] = [
    { label: "Tools", href: "/#tools" },
    { label: "Why PDFTools", href: "/#why" },
    { label: "FAQ", href: "/#faq" },
];

export const features: Feature[] = [
    {
        title: "Your files never leave your device",
        description:
            "PDFs are opened and processed right in your browser. There is no upload and no server to receive them.",
        icon: ShieldCheck,
    },
    {
        title: "Works offline",
        description:
            "After the page loads, every tool keeps working without an internet connection.",
        icon: Wifi,
    },
    {
        title: "No limits, no watermarks",
        description:
            "No sign-up, no daily quota and no branding on your documents. Only your device’s memory is the limit.",
        icon: Sparkles,
    },
    {
        title: "Fast on any device",
        description:
            "No waiting for uploads or downloads. Processing starts instantly and runs on your own hardware.",
        icon: HardDrive,
    },
];

export const faq: FaqItem[] = [
    {
        question: "Are my PDFs uploaded anywhere?",
        answer: "No. Everything happens inside your browser using JavaScript. Your files are never sent to a server, and the site has no backend that could store them. You can confirm this in your browser’s network tab, or by switching to airplane mode after the page loads.",
    },
    {
        question: "Does editing reduce quality?",
        answer: "No. Merging, splitting, reordering, rotating and deleting pages copy content from the original as it is, without re-rendering or recompressing, so text stays selectable and images keep their quality. Only Strong compression and PDF to Images re-render pages.",
    },
    {
        question: "Is there a file size limit?",
        answer: "There is no limit imposed by the site. Because files are processed in memory, very large PDFs depend on how much memory your device and browser can use.",
    },
    {
        question: "Can I use password-protected PDFs?",
        answer: "Not yet. Protected files are flagged when you add them. Remove the password in your PDF viewer first, then add the file again.",
    },
    {
        question: "Why can’t I select text after Strong compression?",
        answer: "Strong compression turns each page into a compressed picture, which is what makes the file so much smaller. Use Light compression if you need to keep the text searchable.",
    },
    {
        question: "Can it read text from scanned documents?",
        answer: "PDF to Text reads the text that is stored in the file. Scans and photos have no stored text and would need OCR, which isn’t included yet.",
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
