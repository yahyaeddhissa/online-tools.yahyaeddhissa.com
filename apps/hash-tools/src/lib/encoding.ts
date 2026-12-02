import { bytesToHex, hexToBytes, utf8 } from "./bytes";

export type EncodingMode = "hex" | "binary" | "url" | "html";

export interface EncodingOptions {
    separator: string;
    uppercase: boolean;
    /** URL: encode reserved characters too (encodeURIComponent). */
    component: boolean;
    /** HTML: also escape every non-ASCII character as a numeric entity. */
    escapeNonAscii: boolean;
}

export const defaultEncodingOptions: EncodingOptions = {
    separator: " ",
    uppercase: false,
    component: true,
    escapeNonAscii: false,
};

export function encode(mode: EncodingMode, text: string, o: EncodingOptions): string {
    switch (mode) {
        case "hex": {
            const bytes = utf8.encode(text);
            return Array.from(bytes, (b) => bytesToHex(Uint8Array.of(b), o.uppercase)).join(
                o.separator,
            );
        }
        case "binary":
            return Array.from(utf8.encode(text), (b) => b.toString(2).padStart(8, "0")).join(
                o.separator,
            );
        case "url":
            return o.component ? encodeURIComponent(text) : encodeURI(text);
        case "html":
            return Array.from(text, (ch) => {
                const map: Record<string, string> = {
                    "&": "&amp;",
                    "<": "&lt;",
                    ">": "&gt;",
                    '"': "&quot;",
                    "'": "&#39;",
                };
                if (map[ch]) return map[ch];
                const cp = ch.codePointAt(0)!;
                return o.escapeNonAscii && cp > 126 ? `&#x${cp.toString(16).toUpperCase()};` : ch;
            }).join("");
    }
}

export function decode(mode: EncodingMode, text: string): string {
    switch (mode) {
        case "hex":
            return utf8.decode(hexToBytes(text));
        case "binary": {
            const clean = text.replace(/\s+/g, "");
            if (/[^01]/.test(clean)) throw new Error("Binary input may only contain 0 and 1");
            if (clean.length % 8 !== 0)
                throw new Error("Binary input length must be a multiple of 8 bits");
            const bytes = Uint8Array.from(clean.match(/.{8}/g) ?? [], (b) => parseInt(b, 2));
            return utf8.decode(bytes);
        }
        case "url":
            try {
                return decodeURIComponent(text.replace(/\+/g, " "));
            } catch {
                throw new Error("Malformed percent-encoding");
            }
        case "html":
            if (typeof DOMParser === "undefined") return text;
            return (
                new DOMParser().parseFromString(text, "text/html").documentElement.textContent ?? ""
            );
    }
}
