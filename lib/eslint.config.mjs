import geopsFlatConfig from "@geops/eslint-config-react/flat";
import { defineConfig } from "eslint/config";

export default defineConfig(
  {
    ignores: ["build/**", "coverage/**", "data/**", ".parcel-cache/**"],
  },
  {
    files: ["**/*.ts"],
    extends: [geopsFlatConfig],
    languageOptions: {
      parserOptions: {
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
);
