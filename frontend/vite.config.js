import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/normalize": "http://localhost:5000",
      "/steps": "http://localhost:5000",
    },
  },
});
