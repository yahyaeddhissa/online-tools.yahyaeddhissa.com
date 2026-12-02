export interface Candidate {
    name: string;
    /** "likely" for common algorithms of this length, "possible" otherwise. */
    confidence: "likely" | "possible";
    /** Matching id in the app's hash algorithm list, enabling plaintext verification. */
    algorithmId?: string;
}

export interface Identification {
    encoding: "hex" | "base64" | "modular" | "unknown";
    bits: number;
    candidates: Candidate[];
}

const hexLengths: Record<number, Candidate[]> = {
    8: [
        { name: "CRC32", confidence: "likely", algorithmId: "crc32" },
        { name: "Adler-32", confidence: "possible" },
    ],
    32: [
        { name: "MD5", confidence: "likely", algorithmId: "md5" },
        { name: "NTLM", confidence: "possible" },
        { name: "MD4", confidence: "possible" },
        { name: "LM", confidence: "possible" },
    ],
    40: [
        { name: "SHA-1", confidence: "likely", algorithmId: "sha1" },
        { name: "RIPEMD-160", confidence: "possible", algorithmId: "ripemd160" },
    ],
    56: [
        { name: "SHA-224", confidence: "likely", algorithmId: "sha224" },
        { name: "SHA3-224", confidence: "possible", algorithmId: "sha3-224" },
        { name: "SHA-512/224", confidence: "possible", algorithmId: "sha512-224" },
        { name: "Keccak-224", confidence: "possible", algorithmId: "keccak-224" },
    ],
    64: [
        { name: "SHA-256", confidence: "likely", algorithmId: "sha256" },
        { name: "SHA3-256", confidence: "possible", algorithmId: "sha3-256" },
        { name: "Keccak-256", confidence: "possible", algorithmId: "keccak-256" },
        { name: "BLAKE2s-256", confidence: "possible", algorithmId: "blake2s" },
        { name: "BLAKE3", confidence: "possible", algorithmId: "blake3" },
        { name: "SHA-512/256", confidence: "possible", algorithmId: "sha512-256" },
    ],
    96: [
        { name: "SHA-384", confidence: "likely", algorithmId: "sha384" },
        { name: "SHA3-384", confidence: "possible", algorithmId: "sha3-384" },
        { name: "Keccak-384", confidence: "possible", algorithmId: "keccak-384" },
    ],
    128: [
        { name: "SHA-512", confidence: "likely", algorithmId: "sha512" },
        { name: "SHA3-512", confidence: "possible", algorithmId: "sha3-512" },
        { name: "Keccak-512", confidence: "possible", algorithmId: "keccak-512" },
        { name: "BLAKE2b-512", confidence: "possible", algorithmId: "blake2b" },
        { name: "Whirlpool", confidence: "possible" },
    ],
};

const modular: { test: RegExp; name: string }[] = [
    { test: /^\$2[abxy]?\$\d{2}\$[./A-Za-z0-9]{53}$/, name: "bcrypt" },
    { test: /^\$argon2(id|i|d)\$/, name: "Argon2" },
    { test: /^\$scrypt\$/, name: "scrypt" },
    { test: /^\$pbkdf2(-sha(1|256|512))?\$/, name: "PBKDF2" },
    { test: /^\$1\$/, name: "MD5-crypt" },
    { test: /^\$5\$/, name: "SHA-256-crypt" },
    { test: /^\$6\$/, name: "SHA-512-crypt" },
    { test: /^\$P\$|^\$H\$/, name: "phpass (WordPress / phpBB)" },
    { test: /^\{SHA\}/, name: "LDAP SHA-1 (Base64)" },
];

export function identifyHash(input: string): Identification | null {
    const value = input.trim();
    if (!value) return null;

    const mod = modular.find((m) => m.test.test(value));
    if (mod) {
        return {
            encoding: "modular",
            bits: 0,
            candidates: [{ name: mod.name, confidence: "likely" }],
        };
    }

    const stripped = value.replace(/^0x/i, "");
    if (/^[0-9a-f]+$/i.test(stripped)) {
        return {
            encoding: "hex",
            bits: stripped.length * 4,
            candidates: hexLengths[stripped.length] ?? [],
        };
    }

    if (/^[A-Za-z0-9+/_-]+={0,2}$/.test(value) && value.length >= 8) {
        const unpadded = value.replace(/=+$/, "");
        const bytes = Math.floor((unpadded.length * 3) / 4);
        const candidates = hexLengths[bytes * 2] ?? [];
        return { encoding: "base64", bits: bytes * 8, candidates };
    }

    return { encoding: "unknown", bits: 0, candidates: [] };
}
