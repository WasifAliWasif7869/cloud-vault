export default function Empty({
  label,
  ...props
}: SVGProps & { label?: string }) {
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
      {label && (
        <text
          x="20"
          y="32"
          fill="#fff"
          fontSize="8.5"
          fontWeight="700"
          fontFamily="system-ui, sans-serif"
          textAnchor="middle"
          textLength={label.length > 4 ? 24 : undefined}
          lengthAdjust="spacingAndGlyphs"
        >
          {label.toUpperCase()}
        </text>
      )}
    </svg>
  );
}
