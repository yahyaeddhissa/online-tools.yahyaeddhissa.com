import { CpuIcon, Hash, ShieldCheckIcon, WifiIcon, ZapIcon } from "lucide-react";
import type { FaqItem, Feature, NavLink } from "@online-tools/ui";

export const brand = { name: "HashTools", href: "/", icon: Hash };

export const navLinks: NavLink[] = [
    { label: "Tools", href: "/#tools" },
    { label: "Why HashTools", href: "/#why" },
    { label: "FAQ", href: "/#faq" },
];

export const features: Feature[] = [
    {
        icon: ShieldCheckIcon,
        title: "Private by design",
        description: "Text, files, keys and passwords are processed on your device. No uploads, no accounts, no tracking.",
    },
    {
        icon: WifiIcon,
        title: "Works offline",
        description: "Once the page has loaded, every tool keeps working without a network connection.",
    },
    {
        icon: ZapIcon,
        title: "Fast and live",
        description: "Results update as you type. Large files are hashed in streamed chunks to keep memory low.",
    },
    {
        icon: CpuIcon,
        title: "Standards-based",
        description: "Built on the browser's Web Crypto API and audited open-source libraries.",
    },
];

export const faq: FaqItem[] = [
    {
        question: "Is my data uploaded anywhere?",
        answer:
            "No. Every tool runs entirely in your browser with JavaScript and the Web Crypto API. Nothing you type or select is sent to a server, and the site has no backend that could receive it. You can verify this by opening your browser's network tab, or by going offline after the page loads.",
    },
    {
        question: "Which hash algorithms are supported?",
        answer:
            "MD5, SHA-1, SHA-2 (224, 256, 384, 512, 512/224, 512/256), SHA-3, Keccak, RIPEMD-160, BLAKE2b, BLAKE2s, BLAKE3 and CRC32, for both text and files.",
    },
    {
        question: "Can I hash large files?",
        answer:
            "Yes. Files are read in streamed chunks, so multi-gigabyte files can be hashed without loading them fully into memory. Speed depends on your device.",
    },
    {
        question: "Is MD5 or SHA-1 safe to use?",
        answer:
            "Not for security. Both are broken for collision resistance and should only be used for checksums and legacy compatibility. Use SHA-256 or SHA-3 for integrity, and bcrypt or Argon2id for passwords.",
    },
    {
        question: "How does the AES tool protect my data?",
        answer:
            "It derives a 256-bit key from your passphrase with PBKDF2-SHA-256 (600,000 iterations) and a random salt, then encrypts with AES-256-GCM using a random IV. The salt and IV are stored alongside the ciphertext. There is no way to recover data if you forget the passphrase.",
    },
    {
        question: "Are the generated passwords and keys truly random?",
        answer:
            "Yes. Random values come from crypto.getRandomValues, the browser's cryptographically secure random number generator, never from Math.random.",
    },
    {
        question: "Does it cost anything or require an account?",
        answer: "No. The tools are free and there is nothing to sign up for.",
    },
];
