import js from "@eslint/js";
import eslintPluginPrettier from "eslint-plugin-prettier/recommended";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";

/**
 * Layers of the app, from the inside out (see docs/arquitetura.md). Each one lists what it must
 * not import, so a rule never depends on a screen and a screen never changes data by itself.
 */
const screens = ["@/features/**", "@/routes/**"];
const layers = {
  domain: {
    files: ["src/domain/**"],
    forbidden: ["@/*", "@/*/**", "!@/domain", "!@/domain/**", "react", "react-dom", "@tanstack/*"],
    message: "Rules are pure: domain only imports domain.",
  },
  example: {
    files: ["src/example/**"],
    forbidden: ["@/*", "@/*/**", "!@/domain", "!@/domain/**", "!@/example", "!@/example/**"],
    message: "Example data only knows the domain.",
  },
  store: {
    files: ["src/store/**"],
    forbidden: [...screens, "@/components/**", "@/symbols/**"],
    message: "The store keeps and changes data; it knows nothing about screens.",
  },
  lib: {
    files: ["src/lib/**"],
    forbidden: [...screens, "@/components/**", "@/symbols/**", "@/store/**", "@/example"],
    message: "Helpers of the browser and of the look know nothing about the app.",
  },
  symbols: {
    files: ["src/symbols/**"],
    forbidden: [...screens, "@/store/**", "@/example"],
    message: "Shared pieces receive everything by props.",
  },
  components: {
    files: ["src/components/**"],
    forbidden: [...screens, "@/symbols/**", "@/store/**", "@/example"],
    message: "Shared pieces receive everything by props.",
  },
  features: {
    files: ["src/features/**"],
    forbidden: ["@/routes/**", "@/example", "@/store/app-store", "@/store/browser-copy"],
    message: "Screens read with store/hooks and change data with store/actions.",
  },
  routes: {
    files: ["src/routes/**"],
    forbidden: ["@/store/**", "@/domain/**", "@/example"],
    message: "Routes only connect an address to a page of features.",
  },
};
const preserved = {
  group: ["@/preserved/**"],
  message: "Kept for the future; not part of the app.",
};

export default tseslint.config(
  { ignores: ["dist", ".output", ".vinxi", ".wrangler", "src/routeTree.gen.ts"] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
    plugins: {
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      // A leading _ says it is unused on purpose.
      "@typescript-eslint/no-unused-vars": [
        "error",
        {
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
          destructuredArrayIgnorePattern: "^_",
        },
      ],
      "react-refresh/only-export-components": ["warn", { allowConstantExport: true }],
    },
  },
  ...Object.values(layers).map(({ files, forbidden, message }) => ({
    files,
    // Tests may use the example data.
    ignores: ["**/*.test.ts"],
    rules: {
      "no-restricted-imports": ["error", { patterns: [{ group: forbidden, message }, preserved] }],
    },
  })),
  {
    // Files that TanStack Router and shadcn/ui write with more than components.
    files: ["src/routes/**", "src/components/ui/**"],
    rules: { "react-refresh/only-export-components": "off" },
  },
  eslintPluginPrettier,
);
