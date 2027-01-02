import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dir = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  root: dir,
  plugins: [
    react(),
    {
      name: "qa-mocks",
      enforce: "pre",
      resolveId(source) {
        if (/Hooks\/useAuth(\.jsx)?$/.test(source)) {
          return path.resolve(dir, "mocks/useAuth.jsx");
        }
        if (/Hooks\/useRole(\.jsx)?$/.test(source)) {
          return path.resolve(dir, "mocks/useRole.jsx");
        }
        if (/Hooks\/useAxiosSecure(\.jsx)?$/.test(source)) {
          return path.resolve(dir, "mocks/useAxiosSecure.js");
        }
        return null;
      },
    },
  ],
  server: {
    port: 4179,
    strictPort: true,
    fs: { allow: [path.resolve(dir, "..")] },
  },
});
