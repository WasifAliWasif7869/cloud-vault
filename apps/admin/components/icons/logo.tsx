import { SVGProps } from "react";
const Logo = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 256 256"
    width="256"
    height="256"
    {...props}
  >
    <rect width="256" height="256" rx="60" className="fill-brand-logo" />

    <path
      d="M 112 124 L 112 94 L 80 94 L 128 46 L 176 94 L 144 94 L 144 124 Z"
      fill="var(--brand-logo-foreground)"
      stroke="var(--brand-logo-foreground)"
      strokeWidth="6"
      strokeLinejoin="round"
    />

    <rect
      x="56"
      y="144"
      width="144"
      height="52"
      rx="20"
      fill="none"
      stroke="var(--brand-logo-foreground)"
      strokeWidth="14"
    />

    <circle cx="88" cy="170" r="7" fill="var(--brand-logo-foreground)" />
    <circle cx="114" cy="170" r="7" fill="var(--brand-logo-foreground)" />
  </svg>
);
export default Logo;
