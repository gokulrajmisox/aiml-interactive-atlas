import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [tailwindcss(), react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules")) {
            if (id.includes("three") || id.includes("@react-three")) return "vendor-three";
            if (id.includes("katex")) return "vendor-katex";
            if (id.includes("gsap") || id.includes("@barba")) return "vendor-motion";
            if (id.includes("@hugeicons") || id.includes("lucide-react")) return "vendor-icons";
            if (id.includes("react-router") || id.includes("react-dom") || id.includes("/react/")) {
              return "vendor-react";
            }
          }
          if (id.includes("src/data/studyGuideData.json")) return "data-curriculum";
          return undefined;
        },
      },
    },
  },
});
