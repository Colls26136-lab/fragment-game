import { defineConfig } from "vite";

export default defineConfig({
  server: {
    fs: {
      // Solo solutions, diagnostic scripts and internal reports belong to the server workspace.
      deny: [".env", ".env.*", "*.{crt,pem}", "**/.git/**", "**/server/**", "**/supabase/**", "**/scripts/**", "**/docs/**", "**/*.md"],
    },
    proxy: {
      "/api": "http://localhost:3000",
    },
  },
});
