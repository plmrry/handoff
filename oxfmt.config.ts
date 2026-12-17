import { defineConfig } from "oxfmt";

export default defineConfig({
  ignorePatterns: [
    "**/.archive/**",
    "**/*.[0-9].ts",
    "**/*.[0-9].tsx",
    "/.archive/**",
  ],
  overrides: [
    {
      files: ["apps/handoff-website/**/*"],
      options: {
        sortTailwindcss: {
          stylesheet: "./apps/handoff-website/src/app/globals.css",
        },
      },
    },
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
        sortTailwindcss: {
          stylesheet: "./apps/playground/src/app/globals.css",
        },
      },
    },
    {
      excludeFiles: ["**/*.json", "**/*.jsonc"],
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
    customGroups: [
      {
        elementNamePattern: ["react", "react-**"],
        groupName: "react-libs",
      },
    ],
    groups: [
      "react-libs",
      "type-import",
      ["value-builtin", "value-external"],
      "type-internal",
      "value-internal",
      ["type-parent", "type-sibling", "type-index"],
      ["value-parent", "value-sibling", "value-index"],
      "unknown",
    ],
    internalPattern: ["#/"],
    newlinesBetween: false,
  },
  sortPackageJson: {
    sortScripts: true,
  },
  sortTailwindcss: {
    stylesheet: "./apps/uniform/src/app/globals.css",
  },
  tabWidth: 2,
  trailingComma: "none",
});
