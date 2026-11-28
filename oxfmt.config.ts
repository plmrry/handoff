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
  ],
  printWidth: 80,
  sortImports: {
    customGroups: [
      {
        elementNamePattern: ["react", "react/**", "react-dom", "react-dom/**"],
        groupName: "react",
      },
    ],
    groups: [
      "type-builtin",
      "value-builtin",
      "react",
      "type-external",
      "value-external",
      ["type-internal", "type-subpath"],
      ["value-internal", "value-subpath"],
      ["type-parent", "type-sibling", "type-index"],
      ["value-parent", "value-sibling", "value-index"],
      "style",
      "unknown",
    ],
    internalPattern: ["#/"],
    newlinesBetween: false,
  },
  sortPackageJson: {
    sortScripts: true,
  },
  tabWidth: 2,
  trailingComma: "all",
});
