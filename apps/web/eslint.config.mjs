import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

/**
 * Theme guardrails. The design tokens in app/globals.css are the single source
 * of truth, but neither tsc nor the type system can see a class string — so a
 * hardcoded colour is invisible to every other gate. These rules make the
 * remaining ones countable, so the de-hardcoding sweep has a budget that can
 * only go down.
 */
const HARDCODED_COLOR_PATTERNS = [
  {
    // bg-white/10, border-black/25, ring-white, shadow-black/60 ...
    pattern:
      "\\b(bg|text|border|ring|from|to|via|shadow|fill|stroke|outline|divide|decoration|accent|caret)-(white|black)(\\/\\d{1,3})?\\b",
    message:
      "Hardcoded white/black alpha. Use a token: bg-surface-*, bg-muted, bg-secondary, bg-accent, border-border, ring-border, bg-overlay.",
  },
  {
    // bg-[#1E3055], text-[#fff] ...
    pattern: "-\\[#[0-9a-fA-F]{3,8}\\]",
    message:
      "Arbitrary hex in a class. Add a token to app/globals.css and use that instead.",
  },
  {
    // text-color-accent-fg — a --color-* var name used as a utility. Never valid.
    pattern: "\\b(text|bg|border|ring|fill|stroke)-color-",
    message:
      "`--color-*` is the theme variable name, not a utility. Use e.g. text-accent-foreground, not text-color-accent-fg.",
  },
  {
    // bg-indigo-500, text-slate-300 ... the stock palette bypasses the theme.
    pattern:
      "\\b(bg|text|border|ring|from|to|via|fill|stroke)-(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\\d{2,3}\\b",
    message:
      "Stock Tailwind palette bypasses the theme. Use a semantic token or a --file-*/--folder-*/--chart-* token.",
  },
];

const colorRules = HARDCODED_COLOR_PATTERNS.flatMap(({ pattern, message }) => [
  { selector: `Literal[value=/${pattern}/]`, message },
  { selector: `TemplateElement[value.raw=/${pattern}/]`, message },
]);

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      "@typescript-eslint/no-unused-vars": [
        "warn",
        {
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
          destructuredArrayIgnorePattern: "^_",
          caughtErrorsIgnorePattern: "^_",
        },
      ],
    },
  },
  {
    files: ["app/**/*.{ts,tsx}", "features/**/*.{ts,tsx}", "components/**/*.{ts,tsx}", "lib/**/*.{ts,tsx}"],
    ignores: [
      // Real Google brand marks — these hexes are the brand, not a theme choice.
      "components/icons/google-drive-icon.tsx",
      "components/icons/google-icon.tsx",
      // A true black letterbox behind remote video is correct, not a theme colour.
      "features/shared/applications/browser/components/browser-screen.tsx",
      // Attribute selectors matching recharts' own DOM output, not applied colours.
      "components/ui/chart.tsx",
    ],
    rules: {
      "no-restricted-syntax": ["warn", ...colorRules],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
