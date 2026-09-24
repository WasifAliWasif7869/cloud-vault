import { loadStripe, type Appearance } from "@stripe/stripe-js";

const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;

export const stripePromise = publishableKey ? loadStripe(publishableKey) : null;

/* The Elements iframe is cross-origin, so it cannot inherit the page's font.
   It has to be handed the source explicitly or it silently falls back to a
   system stack — which is why "Segoe UI" appeared to work here: it was just
   installed on the client. */
export const stripeFonts = [
  {
    cssSrc:
      "https://fonts.googleapis.com/css2?family=Ubuntu+Sans:wght@400;500;700&display=swap",
  },
];

// Appends an alpha channel to a 6-digit hex token, matching the app's 0.18
// `-muted` tint convention (see app/globals.css) without needing a dedicated
// --primary-muted token that only Stripe would ever consume.
const withAlpha = (hex: string, alpha: number) =>
  hex.length === 7
    ? `${hex}${Math.round(alpha * 255)
        .toString(16)
        .padStart(2, "0")}`
    : hex;

/* Elements can't read CSS custom properties, so the app's own design tokens
   are read back at call time via getComputedStyle instead of duplicating
   them as hex literals that would silently drift from app/globals.css.
   Caller must be client-only (document is required). */
export function buildStripeAppearance(): Appearance {
  const style = getComputedStyle(document.documentElement);
  const token = (name: string) => style.getPropertyValue(name).trim();

  const surface = token("--surface-2");
  const surfaceHover = token("--surface-3");
  const border = token("--border");
  const borderInput = token("--input");
  const text = token("--foreground");
  const textMuted = token("--muted-foreground");
  const placeholder = token("--muted-foreground");
  const primary = token("--primary");
  const primaryMuted = withAlpha(primary, 0.18);
  const destructive = token("--destructive");
  const success = token("--success");

  return {
    theme: "night",
    variables: {
      colorPrimary: primary,
      colorBackground: surface,
      colorText: text,
      colorTextSecondary: textMuted,
      colorTextPlaceholder: placeholder,
      colorDanger: destructive,
      colorSuccess: success,
      borderRadius: "10px",
      fontSizeBase: "14px",
      spacingUnit: "4px",
      fontFamily: '"Ubuntu Sans", "Ubuntu", system-ui, -apple-system, sans-serif',
    },
    rules: {
      ".Input": {
        backgroundColor: surface,
        border: `1px solid ${borderInput}`,
        boxShadow: "none",
        color: text,
      },
      ".Input:focus": {
        border: `1px solid ${primary}`,
        boxShadow: `0 0 0 3px ${primaryMuted}`,
      },
      ".Input::placeholder": { color: placeholder },
      ".Label": { color: textMuted, fontWeight: "500" },
      ".Tab": {
        backgroundColor: surface,
        border: `1px solid ${border}`,
        boxShadow: "none",
        color: text,
      },
      ".Tab:hover": { backgroundColor: surfaceHover, color: text },
      ".Tab--selected": {
        backgroundColor: primaryMuted,
        border: `1px solid ${primary}`,
        color: text,
      },
      ".Block": { backgroundColor: surface, border: `1px solid ${border}` },
      ".CheckboxInput": {
        backgroundColor: surface,
        border: `1px solid ${borderInput}`,
      },
    },
  };
}
