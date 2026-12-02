const encoder = new TextEncoder();
const decoder = new TextDecoder();

export const utf8 = {
    encode: (text: string) => encoder.encode(text),
    decode: (bytes: Uint8Array) => decoder.decode(bytes),
};

export function bytesToHex(bytes: Uint8Array, upper = false) {
    let out = "";
    for (const b of bytes) out += b.toString(16).padStart(2, "0");
    return upper ? out.toUpperCase() : out;
}

export function hexToBytes(hex: string) {
    const clean = hex.replace(/0x/gi, "").replace(/[\s:,-]/g, "");
    if (clean.length % 2 !== 0 || /[^0-9a-f]/i.test(clean)) throw new Error("Invalid hex string");
    const out = new Uint8Array(clean.length / 2);
    for (let i = 0; i < out.length; i++) out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
    return out;
}

export function bytesToBase64(bytes: Uint8Array, { url = false, pad = true } = {}) {
    let binary = "";
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
        binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
    }
    let out = btoa(binary);
    if (url) out = out.replace(/\+/g, "-").replace(/\//g, "_");
    if (!pad) out = out.replace(/=+$/, "");
    return out;
}

/** Accepts standard and URL-safe alphabets, with or without padding. */
export function base64ToBytes(input: string) {
    let s = input.replace(/\s+/g, "").replace(/-/g, "+").replace(/_/g, "/");
    if (/[^A-Za-z0-9+/=]/.test(s)) throw new Error("Invalid Base64 string");
    s = s.replace(/=+$/, "");
    if (s.length % 4 === 1) throw new Error("Invalid Base64 length");
    s += "=".repeat((4 - (s.length % 4)) % 4);
    const binary = atob(s);
    const out = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
    return out;
}

export function concatBytes(...parts: Uint8Array[]) {
    const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
    let offset = 0;
    for (const p of parts) {
        out.set(p, offset);
        offset += p.length;
    }
    return out;
}

export function randomBytes(length: number) {
    return crypto.getRandomValues(new Uint8Array(length));
}

/** Uniform random integer in [0, max) without modulo bias. */
export function randomInt(max: number) {
    if (max <= 0 || max > 2 ** 32) throw new RangeError("max out of range");
    const limit = Math.floor(2 ** 32 / max) * max;
    const buf = new Uint32Array(1);
    do crypto.getRandomValues(buf);
    while (buf[0]! >= limit);
    return buf[0]! % max;
}
