import { base64ToBytes, utf8 } from "./bytes";
import { hmacBytes } from "./hashes";

export interface DecodedJwt {
    header: Record<string, unknown>;
    payload: Record<string, unknown>;
    signature: string;
    signingInput: string;
}

function decodePart(part: string) {
    const json = utf8.decode(base64ToBytes(part));
    const value = JSON.parse(json);
    if (typeof value !== "object" || value === null)
        throw new Error("Segment is not a JSON object");
    return value as Record<string, unknown>;
}

export function decodeJwt(token: string): DecodedJwt {
    const parts = token.trim().split(".");
    if (parts.length !== 3) throw new Error("A JWT has three dot-separated parts");
    const [h, p, s] = parts as [string, string, string];
    try {
        return {
            header: decodePart(h),
            payload: decodePart(p),
            signature: s,
            signingInput: `${h}.${p}`,
        };
    } catch (e) {
        throw new Error(`Invalid token: ${e instanceof Error ? e.message : "could not decode"}`);
    }
}

const hmacMap: Record<string, string> = { HS256: "sha256", HS384: "sha384", HS512: "sha512" };

export function supportsVerification(alg: unknown): alg is keyof typeof hmacMap {
    return typeof alg === "string" && alg in hmacMap;
}

export function verifyHmacJwt(jwt: DecodedJwt, secret: Uint8Array) {
    const alg = jwt.header.alg;
    if (!supportsVerification(alg)) throw new Error("Only HS256, HS384 and HS512 can be verified");
    const expected = hmacBytes(hmacMap[alg]!, secret, utf8.encode(jwt.signingInput));
    const actual = base64ToBytes(jwt.signature);
    if (expected.length !== actual.length) return false;
    let diff = 0;
    for (let i = 0; i < expected.length; i++) diff |= expected[i]! ^ actual[i]!;
    return diff === 0;
}

const timeClaims = ["exp", "nbf", "iat"] as const;

export function describeTimeClaims(payload: Record<string, unknown>, now = Date.now()) {
    return timeClaims.flatMap((claim) => {
        const value = payload[claim];
        if (typeof value !== "number") return [];
        const date = new Date(value * 1000);
        const expired = claim === "exp" && date.getTime() < now;
        const notYet = claim === "nbf" && date.getTime() > now;
        return [{ claim, date, expired, notYet }];
    });
}
