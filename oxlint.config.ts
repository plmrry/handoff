import url from "node:url";
import { defineConfig } from "oxlint";

export default defineConfig({
  env: {
    browser: true,
    es2026: true,
    node: true,
  },
  ignorePatterns: [
    "**/.archive/**",
    "**/*.[0-9].ts",
    "**/*.[0-9].tsx",
    "/.archive/**",
  ],
  jsPlugins: [
    "eslint-plugin-better-tailwindcss",
    "eslint-plugin-perfectionist",
    "oxlint-tailwindcss",
  ],
  options: {
    typeAware: true,
    typeCheck: true,
  },
  overrides: [
    {
      files: ["packages/handoff/src/handoff-head.tsx"],
      rules: {
        "nextjs/no-before-interactive-script-outside-document": "off",
      },
    },
  ],
  plugins: [
    "eslint",
    "import",
    "jsdoc",
    "nextjs",
    "node",
    "oxc",
    "promise",
    "react-perf",
    "react",
    "typescript",
    "unicorn",
    "vitest",
  ],
  rules: {
    "better-tailwindcss/enforce-canonical-classes": "warn",
    "import/consistent-type-specifier-style": ["warn", "prefer-top-level"],
    "no-restricted-imports": [
      "warn",
      {
        paths: [
          {
            allowImportNames: ["default"],
            allowTypeImports: true,
            message: 'Always use `import React from "react"`.',
            name: "react",
          },
          {
            allowImportNames: ["default"],
            allowTypeImports: true,
            message: 'Always use `import ReactDom from "react-dom"`.',
            name: "react-dom",
          },
        ],
      },
    ],
    "perfectionist/sort-array-includes": "warn",
    "perfectionist/sort-arrays": "warn",
    "perfectionist/sort-classes": "warn",
    "perfectionist/sort-decorators": "warn",
    "perfectionist/sort-enums": "warn",
    "perfectionist/sort-export-attributes": "warn",
    "perfectionist/sort-exports": "warn",
    "perfectionist/sort-heritage-clauses": "warn",
    "perfectionist/sort-import-attributes": "warn",
    "perfectionist/sort-interfaces": "warn",
    "perfectionist/sort-intersection-types": "warn",
    "perfectionist/sort-jsx-props": "warn",
    "perfectionist/sort-maps": "warn",
    "perfectionist/sort-named-exports": "warn",
    "perfectionist/sort-named-imports": "warn",
    "perfectionist/sort-object-types": "warn",
    "perfectionist/sort-objects": "warn",
    "perfectionist/sort-sets": "warn",
    "perfectionist/sort-switch-case": "warn",
    "perfectionist/sort-union-types": "warn",
    "perfectionist/sort-variable-declarations": "warn",
    "tailwindcss/enforce-canonical": "warn",
    "tailwindcss/enforce-logical": "warn",
    "tailwindcss/prefer-scale-token": "warn",
    "tailwindcss/prefer-theme-tokens": "warn",
  },
  settings: {
    "better-tailwindcss": {
      cwd: url.fileURLToPath(new URL("./apps/uniform/", import.meta.url)),
      entryPoint: "./src/app/globals.css",
      rootFontSize: 16,
    },
    tailwindcss: {
      entryPoint: [
        {
          files: "apps/handoff-website/**/*",
          use: "./apps/handoff-website/src/app/globals.css",
        },
        {
          files: "packages/handoff/**/*",
          use: "./apps/uniform/src/app/globals.css",
        },
        {
          files: "packages/header/**/*",
          use: "./apps/uniform/src/app/globals.css",
        },
        {
          files: "packages/box-cluster/**/*",
          use: "./apps/uniform/src/app/globals.css",
        },
        {
          files: "packages/hero-message/**/*",
          use: "./apps/uniform/src/app/globals.css",
        },
        {
          files: "packages/signal-flag/**/*",
          use: "./apps/uniform/src/app/globals.css",
        },
        {
          files: "apps/uniform/**/*",
          use: "./apps/uniform/src/app/globals.css",
        },
        {
          files: "apps/victor/**/*",
          use: "./apps/victor/src/app/globals.css",
        },
        {
          files: "apps/whiskey/**/*",
          use: "./apps/whiskey/src/app/globals.css",
        },
        {
          files: "apps/playground/**/*",
          use: "./apps/playground/src/app/globals.css",
        },
      ],
    },
  },
});
