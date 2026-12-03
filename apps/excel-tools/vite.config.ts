import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
    server: { port: 5000 },
    // Prerender fetches the preview server over IPv4; "localhost" may bind IPv6 only.
    preview: { host: "127.0.0.1" },
    resolve: { tsconfigPaths: true },
    // exceljs is CommonJS; bundling it lets its named exports resolve during prerender.
    ssr: { noExternal: ["exceljs"] },
    plugins: [
        tailwindcss(),
        // Static prerender: every tool runs client-side, so the output can be hosted anywhere.
        tanstackStart({ prerender: { enabled: true, crawlLinks: true } }),
        // react's vite plugin must come after start's vite plugin
        viteReact(),
    ],
});
