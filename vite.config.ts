import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import { fileURLToPath, URL } from "node:url"

export default defineConfig({
    plugins: [react()],
    resolve: {
        // The npm `framer` package provides editor types only. This no-op shim
        // lets the same source render in Vite; Framer supplies the real API.
        alias: {
            framer: fileURLToPath(new URL("./src/framer-preview.ts", import.meta.url)),
        },
    },
})
