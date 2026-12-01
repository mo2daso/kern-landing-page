import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
export default defineConfig({
  plugins: [react({ refreshExclude: /./ }), tailwindcss()],
  // Explicit refresh avoids React Fast Refresh conflicts in embedded previews.
  server: { port: 5180, hmr: false },
});
