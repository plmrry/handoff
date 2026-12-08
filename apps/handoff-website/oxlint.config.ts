import { defineConfig } from "oxlint";
import baseConfig from "../../oxlint.config.ts";

export default defineConfig({
  extends: [baseConfig],
  ignorePatterns: baseConfig.ignorePatterns,
  settings: {
    ...baseConfig.settings,
    "better-tailwindcss": {
      cwd: import.meta.dirname,
      entryPoint: "./src/app/globals.css",
      rootFontSize: 16,
    },
  },
});
