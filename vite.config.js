import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { copyFile, mkdir } from "node:fs/promises";
import { join } from "node:path";
import data from "./src/data.json";

export default defineConfig({
  plugins: [
    react(),
    {
      name: "portfolio-route-pages",
      apply: "build",
      async writeBundle({ dir }) {
        const routes = ["skills", "apps", "apps/jotboard", "projects", ...data.projectsPage.map(({ category }) => `projects/${category}`)];
        await Promise.all(routes.map(async (route) => {
          const directory = join(dir, route);
          await mkdir(directory, { recursive: true });
          await copyFile(join(dir, "index.html"), join(directory, "index.html"));
        }));
      },
    },
  ],
  build: {
    outDir: "docs",
  },
});
