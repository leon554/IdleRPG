import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const FONT_FILE = /\.(woff2?|ttf|otf)$/;

export default defineConfig({
    plugins: [react()],
    server: { port: 4321, strictPort: true },
    build: {
        assetsInlineLimit: (filePath) => (FONT_FILE.test(filePath) ? false : undefined),
    },
});
