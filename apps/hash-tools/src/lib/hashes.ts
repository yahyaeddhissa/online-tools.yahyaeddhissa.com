import { blake2b, blake2s } from "@noble/hashes/blake2.js";
import { blake3 } from "@noble/hashes/blake3.js";
import { hmac } from "@noble/hashes/hmac.js";
import { md5, ripemd160, sha1 } from "@noble/hashes/legacy.js";
import { sha224, sha256, sha384, sha512, sha512_224, sha512_256 } from "@noble/hashes/sha2.js";
import {
    keccak_224,
    keccak_256,
    keccak_384,
    keccak_512,
    sha3_224,
    sha3_256,
    sha3_384,
    sha3_512,
} from "@noble/hashes/sha3.js";
import { base64ToBytes, bytesToBase64, bytesToHex, hexToBytes, utf8 } from "./bytes";

export interface Hasher {
    update(data: Uint8Array): unknown;
    digest(): Uint8Array;
}

interface NobleHash {
    outputLen: number;
    blockLen: number;
    create(): Hasher;
}

export interface HashAlgorithm {
    id: string;
    label: string;
    group: "SHA-2" | "SHA-3 / Keccak" | "BLAKE" | "Legacy" | "Checksum";
    bits: number;
    create(): Hasher;
    /** Underlying hash usable with HMAC (absent for non-cryptographic checksums). */
    hmacBase?: NobleHash;
}

const crcTable = (() => {
    const table = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
        let c = n;
        for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
        table[n] = c >>> 0;
    }
    return table;
})();

export function crc32Hasher(): Hasher {
    let crc = 0xffffffff;
    return {
        update(data) {
            for (const byte of data) crc = crcTable[(crc ^ byte) & 0xff]! ^ (crc >>> 8);
        },
        digest() {
            const value = (crc ^ 0xffffffff) >>> 0;
            return new Uint8Array([
                value >>> 24,
                (value >>> 16) & 0xff,
                (value >>> 8) & 0xff,
                value & 0xff,
            ]);
        },
    };
}

function noble(
    id: string,
    label: string,
    group: HashAlgorithm["group"],
    hash: NobleHash,
): HashAlgorithm {
    return {
        id,
        label,
        group,
        bits: hash.outputLen * 8,
        create: () => hash.create(),
        hmacBase: hash,
    };
}

export const algorithms: HashAlgorithm[] = [
    noble("md5", "MD5", "Legacy", md5),
    noble("sha1", "SHA-1", "Legacy", sha1),
    noble("ripemd160", "RIPEMD-160", "Legacy", ripemd160),
    noble("sha224", "SHA-224", "SHA-2", sha224),
    noble("sha256", "SHA-256", "SHA-2", sha256),
    noble("sha384", "SHA-384", "SHA-2", sha384),
    noble("sha512", "SHA-512", "SHA-2", sha512),
    noble("sha512-224", "SHA-512/224", "SHA-2", sha512_224),
    noble("sha512-256", "SHA-512/256", "SHA-2", sha512_256),
    noble("sha3-224", "SHA3-224", "SHA-3 / Keccak", sha3_224),
    noble("sha3-256", "SHA3-256", "SHA-3 / Keccak", sha3_256),
    noble("sha3-384", "SHA3-384", "SHA-3 / Keccak", sha3_384),
    noble("sha3-512", "SHA3-512", "SHA-3 / Keccak", sha3_512),
    noble("keccak-224", "Keccak-224", "SHA-3 / Keccak", keccak_224),
    noble("keccak-256", "Keccak-256", "SHA-3 / Keccak", keccak_256),
    noble("keccak-384", "Keccak-384", "SHA-3 / Keccak", keccak_384),
    noble("keccak-512", "Keccak-512", "SHA-3 / Keccak", keccak_512),
    noble("blake2b", "BLAKE2b-512", "BLAKE", blake2b),
    noble("blake2s", "BLAKE2s-256", "BLAKE", blake2s),
    noble("blake3", "BLAKE3", "BLAKE", blake3),
    { id: "crc32", label: "CRC32", group: "Checksum", bits: 32, create: crc32Hasher },
];

export const defaultAlgorithmId = "sha256";

export function getAlgorithm(id: string) {
    const algo = algorithms.find((a) => a.id === id);
    if (!algo) throw new Error(`Unknown algorithm: ${id}`);
    return algo;
}

export const hmacAlgorithms = algorithms.filter((a) => a.hmacBase);

export type OutputFormat = "hex" | "HEX" | "base64" | "base64url";

export const outputFormats: { value: OutputFormat; label: string }[] = [
    { value: "hex", label: "hex" },
    { value: "HEX", label: "HEX" },
    { value: "base64", label: "Base64" },
    { value: "base64url", label: "Base64URL" },
];

export function formatDigest(bytes: Uint8Array, format: OutputFormat) {
    switch (format) {
        case "hex":
            return bytesToHex(bytes);
        case "HEX":
            return bytesToHex(bytes, true);
        case "base64":
            return bytesToBase64(bytes);
        case "base64url":
            return bytesToBase64(bytes, { url: true, pad: false });
    }
}

export function hashBytes(algorithmId: string, data: Uint8Array) {
    const hasher = getAlgorithm(algorithmId).create();
    hasher.update(data);
    return hasher.digest();
}

export function hashText(algorithmId: string, text: string) {
    return hashBytes(algorithmId, utf8.encode(text));
}

export type KeyEncoding = "utf8" | "hex" | "base64";

export function decodeKey(key: string, encoding: KeyEncoding) {
    if (encoding === "utf8") return utf8.encode(key);
    if (encoding === "hex") return hexToBytes(key);
    return base64ToBytes(key);
}

export function hmacBytes(algorithmId: string, key: Uint8Array, message: Uint8Array) {
    const base = getAlgorithm(algorithmId).hmacBase;
    if (!base) throw new Error("HMAC is not available for this algorithm");
    return hmac(base as Parameters<typeof hmac>[0], key, message);
}

/** Hashes a file in streamed chunks, updating every requested algorithm in one pass. */
export async function hashFile(
    file: Blob,
    algorithmIds: string[],
    onProgress?: (fraction: number) => void,
    signal?: AbortSignal,
) {
    const hashers = algorithmIds.map((id) => [id, getAlgorithm(id).create()] as const);
    const reader = file.stream().getReader();
    let processed = 0;
    let lastReport = 0;
    for (;;) {
        if (signal?.aborted) {
            await reader.cancel();
            throw new DOMException("Aborted", "AbortError");
        }
        const { done, value } = await reader.read();
        if (done) break;
        for (const [, h] of hashers) h.update(value);
        processed += value.length;
        const now = performance.now();
        if (now - lastReport > 50) {
            lastReport = now;
            onProgress?.(file.size ? processed / file.size : 1);
            await new Promise((r) => setTimeout(r));
        }
    }
    onProgress?.(1);
    return Object.fromEntries(hashers.map(([id, h]) => [id, h.digest()])) as Record<
        string,
        Uint8Array
    >;
}
