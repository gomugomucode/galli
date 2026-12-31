import ts from "typescript-eslint";
export default [
  ...ts.configs.recommended,
  {
    ignores: [
      "dist/**",
      "audit/**",
      "scripts/**",
      "node_modules/**",
      "public/**",
    ],
  },
];
