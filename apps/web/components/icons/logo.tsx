import { SVGProps } from "react";
const Logo = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 32 32"
    fill="none"
    {...props}
  >
    <rect width={32} height={32} rx={8} fill="#0e8f7a" />
    <path
      d="M9 11.5A3.5 3.5 0 0 1 12.5 8h7a3.5 3.5 0 0 1 3.5 3.5 1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 9 11.5m0 5a1.5 1.5 0 0 1 1.5-1.5h11a1.5 1.5 0 0 1 1.5 1.5v4a3.5 3.5 0 0 1-3.5 3.5h-7A3.5 3.5 0 0 1 9 20.5z"
      fill="#fff"
      fillOpacity={0.95}
    />
    <circle cx={16} cy={19.5} r={1.6} fill="#0e8f7a" />
  </svg>
);
export default Logo;
