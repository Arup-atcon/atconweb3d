import { defineConfig } from "vitest/config";

// Unit tests cover pure, dependency-free logic (no Payload/Next/DB).
// Integration of the collections, preview route, and migration is verified
// end-to-end (see the plan's verification section), not here.
export default defineConfig({
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
});
