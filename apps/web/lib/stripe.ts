import { loadStripe, type Appearance } from "@stripe/stripe-js";

const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;

export const stripePromise = publishableKey ? loadStripe(publishableKey) : null;

const SURFACE = "#1c1c24";
const SURFACE_HOVER = "#24242c";
const BORDER = "#292930";
const BORDER_INPUT = "#404047";
const TEXT = "#b9b9bc";
const TEXT_STRONG = "#e8e8e9";
const TEXT_MUTED = "#737378";
const PLACEHOLDER = "#5a5a60";
const PRIMARY = "#0067c0";

export const stripeAppearance: Appearance = {
  theme: "night",
  variables: {
    colorPrimary: PRIMARY,
    colorBackground: SURFACE,
    colorText: TEXT,
    colorTextSecondary: TEXT_MUTED,
    colorTextPlaceholder: PLACEHOLDER,
    colorDanger: "#dc2626",
    colorSuccess: "#10b981",
    borderRadius: "10px",
    fontSizeBase: "14px",
    spacingUnit: "4px",
    fontFamily: '"Segoe UI", system-ui, -apple-system, sans-serif',
  },
  rules: {
    ".Input": {
      backgroundColor: SURFACE,
      border: `1px solid ${BORDER_INPUT}`,
      boxShadow: "none",
      color: TEXT_STRONG,
    },
    ".Input:focus": {
      border: `1px solid ${PRIMARY}`,
      boxShadow: "0 0 0 3px rgba(0, 103, 192, 0.35)",
    },
    ".Input::placeholder": { color: PLACEHOLDER },
    ".Label": { color: TEXT_MUTED, fontWeight: "500" },
    ".Tab": {
      backgroundColor: SURFACE,
      border: `1px solid ${BORDER}`,
      boxShadow: "none",
      color: TEXT,
    },
    ".Tab:hover": { backgroundColor: SURFACE_HOVER, color: TEXT_STRONG },
    ".Tab--selected": {
      backgroundColor: "rgba(0, 103, 192, 0.15)",
      border: `1px solid ${PRIMARY}`,
      color: TEXT_STRONG,
    },
    ".Block": { backgroundColor: SURFACE, border: `1px solid ${BORDER}` },
    ".CheckboxInput": {
      backgroundColor: SURFACE,
      border: `1px solid ${BORDER_INPUT}`,
    },
  },
};
