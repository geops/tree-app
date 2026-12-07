import geopsFlatConfig from "@geops/eslint-config-react/flat";
import nextPlugin from "@next/eslint-plugin-next";
import { defineConfig } from "eslint/config";

export default defineConfig(
  {
    ignores: [
      "**/node_modules/**",
      ".next/**",
      "build/**",
      "coverage/**",
      "lib/.parcel-cache/**",
      "lib/build/**",
      "lib/data/**",
      "next-env.d.ts",
      "out/**",
      "public/**",
    ],
  },
  {
    files: ["**/*.{ts,tsx}"],
    extends: [geopsFlatConfig, nextPlugin.flatConfig.recommended],
    languageOptions: {
      parserOptions: {
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      "@next/next/google-font-display": "off",
      "@next/next/google-font-preconnect": "off",
      "@next/next/no-page-custom-font": "off",
    },
  },
);
