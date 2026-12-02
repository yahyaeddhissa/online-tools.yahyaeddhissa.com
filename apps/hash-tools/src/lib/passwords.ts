import { argon2idAsync } from "@noble/hashes/argon2.js";
import { scryptAsync } from "@noble/hashes/scrypt.js";
import bcrypt from "bcryptjs";
import { base64ToBytes, bytesToBase64, randomBytes, utf8 } from "./bytes";

export type PasswordAlgorithm = "bcrypt" | "argon2id" | "scrypt" | "pbkdf2";

export const passwordAlgorithms: {
    value: PasswordAlgorithm;
    label: string;
    description: string;
}[] = [
    { value: "argon2id", label: "Argon2id", description: "Modern, memory-hard. Recommended." },
    { value: "bcrypt", label: "bcrypt", description: "Widely supported. Max 72 bytes." },
    { value: "scrypt", label: "scrypt", description: "Memory-hard, used by many systems." },
    { value: "pbkdf2", label: "PBKDF2-SHA256", description: "FIPS-friendly, CPU-bound." },
];

export interface HashParams {
    bcryptRounds: number;
    argon2MemoryKiB: number;
    argon2Iterations: number;
    argon2Parallelism: number;
    scryptLogN: number;
    pbkdf2Iterations: number;
}

export const defaultParams: HashParams = {
    bcryptRounds: 12,
    argon2MemoryKiB: 19456,
    argon2Iterations: 2,
    argon2Parallelism: 1,
    scryptLogN: 15,
    pbkdf2Iterations: 600_000,
};

const b64 = (bytes: Uint8Array) => bytesToBase64(bytes, { pad: false });
const SCRYPT_R = 8;
const SCRYPT_P = 1;
const DK_LEN = 32;

async function pbkdf2(password: string, salt: Uint8Array, iterations: number, length: number) {
    const key = await crypto.subtle.importKey(
        "raw",
        utf8.encode(password) as Uint8Array<ArrayBuffer>,
        "PBKDF2",
        false,
        ["deriveBits"],
    );
    const bits = await crypto.subtle.deriveBits(
        { name: "PBKDF2", salt: salt as Uint8Array<ArrayBuffer>, iterations, hash: "SHA-256" },
        key,
        length * 8,
    );
    return new Uint8Array(bits);
}

async function derive(
    algorithm: Exclude<PasswordAlgorithm, "bcrypt">,
    password: string,
    salt: Uint8Array,
    p: { m?: number; t?: number; p?: number; ln?: number; r?: number; i?: number },
    length: number,
) {
    const pw = utf8.encode(password);
    if (algorithm === "argon2id") {
        return argon2idAsync(pw, salt, {
            m: p.m!,
            t: p.t!,
            p: p.p!,
            dkLen: length,
            maxmem: 2 ** 32 - 1,
        });
    }
    if (algorithm === "scrypt") {
        return scryptAsync(pw, salt, {
            N: 2 ** p.ln!,
            r: p.r!,
            p: p.p!,
            dkLen: length,
            maxmem: 2 ** 32 - 1,
        });
    }
    return pbkdf2(password, salt, p.i!, length);
}

export async function hashPassword(
    password: string,
    algorithm: PasswordAlgorithm,
    params: HashParams,
) {
    if (algorithm === "bcrypt") return bcrypt.hash(password, params.bcryptRounds);
    const salt = randomBytes(16);
    if (algorithm === "argon2id") {
        const { argon2MemoryKiB: m, argon2Iterations: t, argon2Parallelism: p } = params;
        const out = await derive("argon2id", password, salt, { m, t, p }, DK_LEN);
        return `$argon2id$v=19$m=${m},t=${t},p=${p}$${b64(salt)}$${b64(out)}`;
    }
    if (algorithm === "scrypt") {
        const ln = params.scryptLogN;
        const out = await derive(
            "scrypt",
            password,
            salt,
            { ln, r: SCRYPT_R, p: SCRYPT_P },
            DK_LEN,
        );
        return `$scrypt$ln=${ln},r=${SCRYPT_R},p=${SCRYPT_P}$${b64(salt)}$${b64(out)}`;
    }
    const i = params.pbkdf2Iterations;
    const out = await derive("pbkdf2", password, salt, { i }, DK_LEN);
    return `$pbkdf2-sha256$i=${i}$${b64(salt)}$${b64(out)}`;
}

function parseParams(segment: string) {
    return Object.fromEntries(segment.split(",").map((kv) => kv.split("=") as [string, string]));
}

function equal(a: Uint8Array, b: Uint8Array) {
    if (a.length !== b.length) return false;
    let diff = 0;
    for (let i = 0; i < a.length; i++) diff |= a[i]! ^ b[i]!;
    return diff === 0;
}

export function detectAlgorithm(encoded: string): PasswordAlgorithm | null {
    if (/^\$2[abxy]?\$\d{2}\$/.test(encoded)) return "bcrypt";
    if (encoded.startsWith("$argon2id$")) return "argon2id";
    if (encoded.startsWith("$scrypt$")) return "scrypt";
    if (encoded.startsWith("$pbkdf2-sha256$")) return "pbkdf2";
    return null;
}

export async function verifyPassword(password: string, encoded: string) {
    const algorithm = detectAlgorithm(encoded.trim());
    if (!algorithm) throw new Error("Unrecognized hash format");
    const hash = encoded.trim();
    if (algorithm === "bcrypt") return bcrypt.compare(password, hash);

    const parts = hash.split("$").slice(1);
    try {
        if (algorithm === "argon2id") {
            const [, , paramStr, saltB64, hashB64] = parts as [
                string,
                string,
                string,
                string,
                string,
            ];
            const { m, t, p } = parseParams(paramStr);
            const expected = base64ToBytes(hashB64);
            const out = await derive(
                "argon2id",
                password,
                base64ToBytes(saltB64),
                { m: Number(m), t: Number(t), p: Number(p) },
                expected.length,
            );
            return equal(out, expected);
        }
        const [, paramStr, saltB64, hashB64] = parts as [string, string, string, string];
        const prm = parseParams(paramStr);
        const expected = base64ToBytes(hashB64);
        const salt = base64ToBytes(saltB64);
        const out =
            algorithm === "scrypt"
                ? await derive(
                      "scrypt",
                      password,
                      salt,
                      { ln: Number(prm.ln), r: Number(prm.r), p: Number(prm.p) },
                      expected.length,
                  )
                : await derive("pbkdf2", password, salt, { i: Number(prm.i) }, expected.length);
        return equal(out, expected);
    } catch {
        throw new Error("Malformed hash string");
    }
}
