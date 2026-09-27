import { mediaCredentials } from "@/lib/media-cdn";
import type { PDFViewerConfig } from "@embedpdf/react-pdf-viewer";

const YARU_DARK = {
  background: {
    app: "#17141f",
    surface: "#2e2939",
    surfaceAlt: "#241f31",
    elevated: "#3d3846",
    overlay: "rgb(23 20 31 / 0.7)",
    input: "#241f31",
  },
  foreground: {
    primary: "#dad6dd",
    secondary: "#bab6c2",
    muted: "#bab6c2",
    disabled: "#77767b",
    onAccent: "#2c001e",
  },
  border: {
    default: "rgb(255 255 255 / 0.12)",
    subtle: "rgb(255 255 255 / 0.08)",
    strong: "rgb(255 255 255 / 0.24)",
  },
  accent: {
    primary: "#e95420",
    primaryHover: "#f06a3a",
    primaryActive: "#c7461a",
    primaryLight: "rgb(233 84 32 / 0.2)",
    primaryForeground: "#2c001e",
  },
  interactive: {
    hover: "rgb(255 255 255 / 0.14)",
    active: "rgb(255 255 255 / 0.2)",
    selected: "rgb(233 84 32 / 0.2)",
    focus: "#ff7e52",
    focusRing: "rgb(255 126 82 / 0.5)",
  },
  scrollbar: {
    track: "transparent",
    thumb: "#4a4455",
    thumbHover: "#5e5868",
  },
  tooltip: {
    background: "#3d3846",
    foreground: "#ffffff",
  },
};

const VIEW_ONLY_CATEGORIES = [
  "annotation",
  "redaction",
  "form",
  "insert",
  "mode",
  "document-open",
  "document-close",
  "document-protect",
];

export const createViewerConfig = ({
  url,
  name,
}: {
  url: string;
  name: string;
}): PDFViewerConfig => ({
  theme: { preference: "dark", dark: YARU_DARK },
  fonts: {
    ui: {
      family: "var(--font-sans), system-ui, sans-serif",
      stylesheetUrl: null,
    },
    signature: null,
  },
  tabBar: "never",
  disabledCategories: VIEW_ONLY_CATEGORIES,
  documentManager: {
    initialDocuments: [
      { url, name, requestOptions: { credentials: mediaCredentials(url) } },
    ],
  },
  export: { defaultFileName: name },
});
