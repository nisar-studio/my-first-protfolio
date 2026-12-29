import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Allowed preview hosts are supplied by the environment so no VM hostname is
// committed to source.
const extraHosts = (process.env.__VITE_ADDITIONAL_SERVER_ALLOWED_HOSTS ?? "")
  .split(",")
  .map((host) => host.trim())
  .filter(Boolean);

const devHost = process.env.VITE_DEV_HOST?.trim() || "127.0.0.1";
const base = process.env.VITE_BASE?.trim() || "/";

export default defineConfig({
  base,
  plugins: [react(), tailwindcss()],
  server: {
    host: devHost,
    port: 3000,
    strictPort: true,
    allowedHosts: extraHosts.length > 0 ? extraHosts : undefined,
  },
  preview: {
    host: devHost,
    port: 3000,
  },
});
