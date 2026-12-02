import { describe, expect, it } from "vitest";
import { base64ToBytes, bytesToBase64, bytesToHex, utf8 } from "./bytes";
import { decryptText, encryptText } from "./crypto";
import { decode, defaultEncodingOptions, encode } from "./encoding";
import { decodeKey, formatDigest, hashBytes, hashFile, hashText, hmacBytes } from "./hashes";
import { decodeJwt, verifyHmacJwt } from "./jwt";
import { defaultParams, hashPassword, verifyPassword } from "./passwords";

const hex = (b: Uint8Array) => bytesToHex(b);

describe("hashes", () => {
    it("matches known digests", () => {
        expect(hex(hashText("md5", "abc"))).toBe("900150983cd24fb0d6963f7d28e17f72");
        expect(hex(hashText("sha256", "abc"))).toBe(
            "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
        );
        expect(hex(hashText("sha3-256", "abc"))).toBe(
            "3a985da74fe225b2045c172d6bd390bd855f086e3e9d525b46bfe24511431532",
        );
        expect(hex(hashText("blake3", ""))).toBe(
            "af1349b9f5f9a1a6a0404dea36dcc9499bcb25c9adc112b7cc9a93cae41f3262",
        );
        expect(hex(hashText("crc32", "123456789"))).toBe("cbf43926");
    });

    it("computes HMAC-SHA256", () => {
        const mac = hmacBytes(
            "sha256",
            utf8.encode("key"),
            utf8.encode("The quick brown fox jumps over the lazy dog"),
        );
        expect(hex(mac)).toBe("f7bc83f430538424b13298e6aa6fb143ef4d59a14946175997479dbc2d1a3cd8");
    });

    it("hashes files in chunks identically to one-shot hashing", async () => {
        const data = new Uint8Array(300_000).map((_, i) => i % 251);
        const result = await hashFile(new Blob([data]), ["sha256", "md5"]);
        expect(hex(result.sha256!)).toBe(hex(hashBytes("sha256", data)));
        expect(hex(result.md5!)).toBe(hex(hashBytes("md5", data)));
    });

    it("formats digests", () => {
        const bytes = Uint8Array.of(0xfb, 0xff);
        expect(formatDigest(bytes, "HEX")).toBe("FBFF");
        expect(formatDigest(bytes, "base64")).toBe("+/8=");
        expect(formatDigest(bytes, "base64url")).toBe("-_8");
        expect(decodeKey("0a0b", "hex")).toEqual(Uint8Array.of(10, 11));
    });
});

describe("base64", () => {
    it("round-trips including url-safe and unpadded input", () => {
        const bytes = Uint8Array.of(251, 255, 1, 2, 3);
        expect(base64ToBytes(bytesToBase64(bytes, { url: true, pad: false }))).toEqual(bytes);
        expect(() => base64ToBytes("***")).toThrow();
    });
});

describe("aes", () => {
    it("round-trips and rejects the wrong passphrase", async () => {
        const payload = await encryptText("héllo wörld", "correct horse");
        expect(await decryptText(payload, "correct horse")).toBe("héllo wörld");
        await expect(decryptText(payload, "wrong")).rejects.toThrow(/wrong passphrase/);
    });
});

describe("password hashing", () => {
    const fast = {
        ...defaultParams,
        bcryptRounds: 4,
        argon2MemoryKiB: 64,
        scryptLogN: 10,
        pbkdf2Iterations: 1000,
    };
    it.each(["bcrypt", "argon2id", "scrypt", "pbkdf2"] as const)(
        "hashes and verifies with %s",
        async (algo) => {
            const encoded = await hashPassword("s3cret", algo, fast);
            expect(await verifyPassword("s3cret", encoded)).toBe(true);
            expect(await verifyPassword("nope", encoded)).toBe(false);
        },
    );
});

describe("jwt", () => {
    const token =
        "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c";
    it("decodes and verifies", () => {
        const jwt = decodeJwt(token);
        expect(jwt.payload.name).toBe("John Doe");
        expect(verifyHmacJwt(jwt, utf8.encode("your-256-bit-secret"))).toBe(true);
        expect(verifyHmacJwt(jwt, utf8.encode("other"))).toBe(false);
    });
});

describe("encoding", () => {
    it("round-trips hex, binary and url", () => {
        for (const mode of ["hex", "binary", "url"] as const) {
            expect(decode(mode, encode(mode, "Hi ✓ & you", defaultEncodingOptions))).toBe(
                "Hi ✓ & you",
            );
        }
        expect(encode("html", '<a href="x">', defaultEncodingOptions)).toBe(
            "&lt;a href=&quot;x&quot;&gt;",
        );
    });
});
