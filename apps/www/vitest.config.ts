import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: [
      { find: /^@\/lib\/registry-data$/, replacement: fileURLToPath(new URL("./lib/registry-data.ts", import.meta.url)) },
      { find: "@/lib", replacement: fileURLToPath(new URL("../../packages/registry/lib", import.meta.url)) },
    ],
  },
  test: {
    environment: "node",
    include: ["lib/**/*.test.ts", "scripts/**/*.test.ts"],
  },
});
