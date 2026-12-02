import { base64ToBytes, bytesToBase64, concatBytes, randomBytes, utf8 } from "./bytes";

const MAGIC = utf8.encode("HT1");
const SALT_LEN = 16;
const IV_LEN = 12;
export const PBKDF2_ITERATIONS = 600_000;

const buf = (u: Uint8Array) => u as Uint8Array<ArrayBuffer>;

async function deriveAesKey(
    passphrase: string,
    salt: Uint8Array,
    iterations: number,
    usage: KeyUsage[],
) {
    const material = await crypto.subtle.importKey(
        "raw",
        buf(utf8.encode(passphrase)),
        "PBKDF2",
        false,
        ["deriveKey"],
    );
    return crypto.subtle.deriveKey(
        { name: "PBKDF2", salt: buf(salt), iterations, hash: "SHA-256" },
        material,
        { name: "AES-GCM", length: 256 },
        false,
        usage,
    );
}

/** Output layout: "HT1" | salt(16) | iv(12) | ciphertext+tag. */
export async function encryptBytes(data: Uint8Array, passphrase: string) {
    const salt = randomBytes(SALT_LEN);
    const iv = randomBytes(IV_LEN);
    const key = await deriveAesKey(passphrase, salt, PBKDF2_ITERATIONS, ["encrypt"]);
    const ciphertext = new Uint8Array(
        await crypto.subtle.encrypt({ name: "AES-GCM", iv: buf(iv) }, key, buf(data)),
    );
    return concatBytes(MAGIC, salt, iv, ciphertext);
}

export async function decryptBytes(payload: Uint8Array, passphrase: string) {
    const headerLen = MAGIC.length + SALT_LEN + IV_LEN;
    const validHeader = payload.length > headerLen + 16 && MAGIC.every((b, i) => payload[i] === b);
    if (!validHeader) throw new Error("Not a valid encrypted payload");
    const salt = payload.subarray(MAGIC.length, MAGIC.length + SALT_LEN);
    const iv = payload.subarray(MAGIC.length + SALT_LEN, headerLen);
    const key = await deriveAesKey(passphrase, salt, PBKDF2_ITERATIONS, ["decrypt"]);
    try {
        return new Uint8Array(
            await crypto.subtle.decrypt(
                { name: "AES-GCM", iv: buf(iv) },
                key,
                buf(payload.subarray(headerLen)),
            ),
        );
    } catch {
        throw new Error("Decryption failed: wrong passphrase or corrupted data");
    }
}

export async function encryptText(text: string, passphrase: string) {
    return bytesToBase64(await encryptBytes(utf8.encode(text), passphrase));
}

export async function decryptText(payload: string, passphrase: string) {
    let bytes: Uint8Array;
    try {
        bytes = base64ToBytes(payload);
    } catch {
        throw new Error("Input is not valid Base64");
    }
    return utf8.decode(await decryptBytes(bytes, passphrase));
}

export type KeyPairType = "rsa-2048" | "rsa-3072" | "rsa-4096" | "ec-p256" | "ec-p384" | "ec-p521";

export const keyPairTypes: { value: KeyPairType; label: string }[] = [
    { value: "rsa-2048", label: "RSA 2048-bit" },
    { value: "rsa-3072", label: "RSA 3072-bit" },
    { value: "rsa-4096", label: "RSA 4096-bit" },
    { value: "ec-p256", label: "ECDSA P-256" },
    { value: "ec-p384", label: "ECDSA P-384" },
    { value: "ec-p521", label: "ECDSA P-521" },
];

export function toPem(der: ArrayBuffer, label: string) {
    const body =
        bytesToBase64(new Uint8Array(der))
            .match(/.{1,64}/g)
            ?.join("\n") ?? "";
    return `-----BEGIN ${label}-----\n${body}\n-----END ${label}-----`;
}

const curves = { "ec-p256": "P-256", "ec-p384": "P-384", "ec-p521": "P-521" } as const;

export async function generateKeyPair(type: KeyPairType) {
    const algorithm: RsaHashedKeyGenParams | EcKeyGenParams = type.startsWith("rsa")
        ? {
              name: "RSA-OAEP",
              modulusLength: Number(type.split("-")[1]),
              publicExponent: new Uint8Array([1, 0, 1]),
              hash: "SHA-256",
          }
        : { name: "ECDSA", namedCurve: curves[type as keyof typeof curves] };
    const usages: KeyUsage[] = type.startsWith("rsa") ? ["encrypt", "decrypt"] : ["sign", "verify"];
    const pair = await crypto.subtle.generateKey(algorithm, true, usages);
    const [spki, pkcs8, jwkPublic, jwkPrivate] = await Promise.all([
        crypto.subtle.exportKey("spki", pair.publicKey),
        crypto.subtle.exportKey("pkcs8", pair.privateKey),
        crypto.subtle.exportKey("jwk", pair.publicKey),
        crypto.subtle.exportKey("jwk", pair.privateKey),
    ]);
    return {
        publicPem: toPem(spki, "PUBLIC KEY"),
        privatePem: toPem(pkcs8, "PRIVATE KEY"),
        publicJwk: JSON.stringify(jwkPublic, null, 2),
        privateJwk: JSON.stringify(jwkPrivate, null, 2),
    };
}
