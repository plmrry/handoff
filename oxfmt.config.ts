import { defineConfig } from "oxfmt";

export default defineConfig({
  overrides: [
    {
      files: ["apps/uniform/**/*"],
      options: {
        sortTailwindcss: { stylesheet: "./apps/uniform/src/app/globals.css" },
      },
    },
    {
      files: ["apps/victor/**/*"],
      options: {
        sortTailwindcss: { stylesheet: "./apps/victor/src/app/globals.css" },
      },
    },
    {
      files: ["apps/whiskey/**/*"],
      options: {
        sortTailwindcss: { stylesheet: "./apps/whiskey/src/app/globals.css" },
      },
    },
    {
      files: ["apps/playground/**/*"],
      options: {
        sortTailwindcss: { stylesheet: "./apps/playground/src/app/globals.css" },
      },
    },
    {
      excludes: ["**/*.json", "**/*.jsonc"],
      files: [
        "**/*.cjs",
        "**/*.cts",
        "**/*.js",
        "**/*.jsx",
        "**/*.mjs",
        "**/*.mts",
        "**/*.ts",
        "**/*.tsx",
      ],
      options: { trailingComma: "all" },
    },
  ],
  printWidth: 80,
  sortImports: {
    internalPattern: ["#/"],
    newlinesBetween: false,
  },
  sortPackageJson: {
    sortScripts: true,
  },
  tabWidth: 2,
  trailingComma: "none",
});
