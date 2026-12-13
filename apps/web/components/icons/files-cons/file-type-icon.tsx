import type { FileCategory } from "@/features/shared/common/documents/file-type-icon/file-type";
import type { ReactNode } from "react";

const GLYPH_STROKE = {
  fill: "none",
  stroke: "#fff",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

const GLYPHS: Record<Exclude<FileCategory, "other">, ReactNode> = {
  audio: (
    <g {...GLYPH_STROKE} strokeWidth={2.2}>
      <path d="M12 18.5v3M15.5 15v10M19 12.5v15M22.5 15.5v9M26 13.5v13M29.5 18v4" />
    </g>
  ),
  video: (
    <>
      <rect x="9.5" y="13" width="21" height="14.5" rx="3" {...GLYPH_STROKE} />
      <path
        d="M17.6 16.6v7.3a.6.6 0 0 0 .9.5l5.9-3.65a.6.6 0 0 0 0-1L18.5 16.1a.6.6 0 0 0-.9.5"
        fill="#fff"
      />
    </>
  ),
  image: (
    <>
      <rect x="9.5" y="13" width="21" height="15" rx="3" {...GLYPH_STROKE} />
      <circle cx="15.5" cy="18" r="1.9" fill="#fff" />
      <path d="M10.5 26 17 19.8l4.2 4.2 3-3 5.5 5.2" {...GLYPH_STROKE} />
    </>
  ),
  pdf: (
    <g {...GLYPH_STROKE}>
      <path d="M11 14h10M11 18h18M11 22h18M11 26h12" />
    </g>
  ),
  document: (
    <g {...GLYPH_STROKE}>
      <path d="M11 14h18M11 18h18M11 22h18M11 26h11" />
    </g>
  ),
  spreadsheet: (
    <g {...GLYPH_STROKE} strokeWidth={1.6}>
      <rect x="10" y="13" width="20" height="14.5" rx="2" />
      <path d="M10 17.8h20M10 22.6h20M16.6 13v14.5M23.3 13v14.5" />
    </g>
  ),
  presentation: (
    <g {...GLYPH_STROKE}>
      <rect x="9.5" y="12.5" width="21" height="13" rx="2" />
      <path d="M20 25.5v3M13.5 22l4-3.5 3 2.2 6-5" />
    </g>
  ),
  archive: (
    <>
      <path
        d="M18 12h2v2h-2zM20 14h2v2h-2zM18 16h2v2h-2zM20 18h2v2h-2z"
        fill="#fff"
      />
      <rect
        x="17"
        y="21.5"
        width="6"
        height="6"
        rx="1.4"
        {...GLYPH_STROKE}
        strokeWidth={1.6}
      />
    </>
  ),
  code: (
    <g {...GLYPH_STROKE}>
      <path d="M15 15.5 10.5 20l4.5 4.5M25 15.5l4.5 4.5-4.5 4.5M21.6 13.5l-3.2 13" />
    </g>
  ),
};

export default function FileTypeIcon({
  category,
  label,
  ...props
}: SVGProps & { category: FileCategory; label?: string }) {
  const glyph = category === "other" ? null : GLYPHS[category];

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 40 40"
      width="40"
      height="40"
      fill="none"
      {...props}
    >
      <path
        fill="currentColor"
        d="M4 4a4 4 0 0 1 4-4h16l12 12v24a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z"
      />
      <path fill="#fff" d="m24 0 12 12h-8a4 4 0 0 1-4-4z" opacity=".3" />
      {glyph}
      {label && (
        <text
          x="20"
          y={glyph ? 36 : 29}
          fill="#fff"
          fillOpacity={glyph ? 0.85 : 1}
          fontSize={glyph ? 5.5 : 8.5}
          fontWeight="700"
          fontFamily="system-ui, sans-serif"
          letterSpacing={glyph ? 0.3 : 0}
          textAnchor="middle"
          textLength={label.length > 4 ? (glyph ? 20 : 24) : undefined}
          lengthAdjust="spacingAndGlyphs"
        >
          {label}
        </text>
      )}
    </svg>
  );
}
