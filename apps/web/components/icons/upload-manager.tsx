import { SVGProps } from "react";

export default function UploadManagerIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 48 48"
      width="40"
      height="40"
      {...props}
    >
      <defs>
        <linearGradient id="subtleGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style={{ stopColor: "var(--popover)" }} />
          <stop offset="100%" style={{ stopColor: "var(--background)" }} />
        </linearGradient>
      </defs>
      <circle
        cx="24"
        cy="24"
        r="20"
        fill="url(#subtleGrad)"
        style={{ stroke: "var(--border)" }}
        strokeWidth="1.5"
      />

      <path
        d="M32 27c2.2 0 4-1.8 4-4s-1.8-4-4-4c-.3-3.3-3-6-6.5-6-2.6 0-4.9 1.5-6 3.8-.5-.2-1.1-.3-1.7-.3-2.6 0-4.8 2.1-4.8 4.7 0 .5.1 1 .2 1.5-1.9.8-3.2 2.7-3.2 4.8 0 2.8 2.2 5 5 5h17z"
        fill="none"
        style={{ stroke: "var(--folder-blue)" }}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <path
        d="M24 28V19M21 22l3-3 3 3"
        fill="none"
        style={{ stroke: "var(--foreground-strong)" }}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
