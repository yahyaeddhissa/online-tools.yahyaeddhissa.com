import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
    server: { port: 6000 },
    preview: { host: "127.0.0.1" },
    resolve: { tsconfigPaths: true },
    plugins: [
        tailwindcss(),
        tanstackStart({ prerender: { enabled: true, crawlLinks: true } }),
        viteReact(),
    ],
});
