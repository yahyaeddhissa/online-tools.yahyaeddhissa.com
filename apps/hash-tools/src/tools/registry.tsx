import {
    Binary,
    Braces,
    Dices,
    FileCheck2,
    Fingerprint,
    Hash,
    KeyRound,
    Lock,
    LockKeyhole,
    ScanSearch,
    ShieldHalf,
    Type,
} from "lucide-react";
import { lazy, type ComponentType, type LazyExoticComponent } from "react";
import type { ToolMeta } from "@online-tools/ui";

export interface Tool extends ToolMeta {
    component: LazyExoticComponent<ComponentType>;
}

export const tools: Tool[] = [
    {
        slug: "hash-generator",
        name: "Hash Generator",
        description:
            "MD5, SHA-1, SHA-2, SHA-3, BLAKE, RIPEMD and CRC32 hashes of any text, calculated live.",
        category: "Hashing",
        icon: Hash,
        keywords: [
            "md5",
            "sha256",
            "sha512",
            "sha1",
            "sha3",
            "blake3",
            "ripemd",
            "crc32",
            "digest",
            "checksum",
        ],
        component: lazy(() => import("./hash-generator")),
    },
    {
        slug: "file-checksum",
        name: "File Checksum",
        description: "Hash files of any size and verify them against a published checksum.",
        category: "Hashing",
        icon: FileCheck2,
        keywords: ["file", "verify", "integrity", "sha256", "md5", "download"],
        component: lazy(() => import("./file-checksum")),
    },
    {
        slug: "hmac-generator",
        name: "HMAC Generator",
        description: "Create keyed-hash message authentication codes with any supported hash.",
        category: "Hashing",
        icon: Fingerprint,
        keywords: ["hmac", "mac", "signature", "api", "webhook", "secret"],
        component: lazy(() => import("./hmac-generator")),
    },
    {
        slug: "hash-identifier",
        name: "Hash Identifier",
        description: "Paste a hash and find out which algorithms could have produced it.",
        category: "Hashing",
        icon: ScanSearch,
        keywords: ["identify", "detect", "recognize", "bcrypt", "argon2", "type"],
        component: lazy(() => import("./hash-identifier")),
    },
    {
        slug: "aes-encryption",
        name: "AES Encryption",
        description: "Encrypt and decrypt text or files with a passphrase using AES-256-GCM.",
        category: "Encryption",
        icon: LockKeyhole,
        keywords: ["aes", "encrypt", "decrypt", "gcm", "cipher", "passphrase", "file"],
        component: lazy(() => import("./aes-encryption")),
    },
    {
        slug: "key-pair-generator",
        name: "Key Pair Generator",
        description: "Generate RSA and elliptic-curve key pairs in PEM format.",
        category: "Encryption",
        icon: KeyRound,
        keywords: ["rsa", "ecdsa", "ecdh", "pem", "public key", "private key", "pkcs8", "spki"],
        component: lazy(() => import("./key-pair-generator")),
    },
    {
        slug: "password-hash",
        name: "Password Hashing",
        description: "Hash and verify passwords with bcrypt, Argon2id, scrypt or PBKDF2.",
        category: "Passwords",
        icon: Lock,
        keywords: ["bcrypt", "argon2", "scrypt", "pbkdf2", "kdf", "password", "verify"],
        component: lazy(() => import("./password-hash")),
    },
    {
        slug: "password-generator",
        name: "Password Generator",
        description: "Create strong random passwords with a live strength estimate.",
        category: "Passwords",
        icon: ShieldHalf,
        keywords: ["random", "strong", "secure", "entropy"],
        component: lazy(() => import("./password-generator")),
    },
    {
        slug: "random-generator",
        name: "UUID & Random Generator",
        description:
            "Generate UUID v4 and v7 identifiers or random bytes as hex, Base64 or Base64URL.",
        category: "Generators",
        icon: Dices,
        keywords: ["uuid", "guid", "random", "bytes", "token", "secret", "ulid"],
        component: lazy(() => import("./random-generator")),
    },
    {
        slug: "base64",
        name: "Base64 Encode / Decode",
        description: "Convert text or files to and from Base64 and URL-safe Base64.",
        category: "Encoding",
        icon: Binary,
        keywords: ["base64", "base64url", "encode", "decode", "atob", "btoa", "data uri"],
        component: lazy(() => import("./base64")),
    },
    {
        slug: "encoding-converter",
        name: "Text Encoding Converter",
        description: "Convert text to and from hex, binary, URL encoding and HTML entities.",
        category: "Encoding",
        icon: Type,
        keywords: ["hex", "binary", "url", "percent", "html", "entities", "utf-8", "ascii"],
        component: lazy(() => import("./encoding-converter")),
    },
    {
        slug: "jwt-decoder",
        name: "JWT Decoder",
        description:
            "Inspect JSON Web Tokens and verify HMAC signatures without sending them anywhere.",
        category: "Encoding",
        icon: Braces,
        keywords: ["jwt", "token", "json web token", "decode", "hs256", "claims", "auth"],
        component: lazy(() => import("./jwt-decoder")),
    },
];

export function getTool(slug: string) {
    return tools.find((t) => t.slug === slug);
}

export function relatedTools(slug: string, limit = 6) {
    const current = getTool(slug);
    if (!current) return [];
    const sameCategory = tools.filter((t) => t.category === current.category && t.slug !== slug);
    const others = tools.filter((t) => t.category !== current.category);
    return [...sameCategory, ...others].slice(0, limit);
}

export const toolHref = (tool: Pick<ToolMeta, "slug">) => `/tools/${tool.slug}`;
