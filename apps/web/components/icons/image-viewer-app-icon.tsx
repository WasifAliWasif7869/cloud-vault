import { SVGProps } from "react";

export default function ImageViewerAppIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 48 48"
      width="40"
      height="40"
      {...props}
    >
      <defs>
        <linearGradient id="imageViewerSky" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#5fa8e8" />
          <stop offset="100%" stopColor="#a9d4f5" />
        </linearGradient>
      </defs>
      <rect x="5" y="9" width="38" height="30" rx="4" fill="#f4f1f6" />
      <rect
        x="8"
        y="12"
        width="32"
        height="24"
        rx="2"
        fill="url(#imageViewerSky)"
      />
      <circle cx="31" cy="18.5" r="3" fill="#ffd54a" />
      <path
        d="M8 31.5 17 22l7.5 8 4-4L40 34v0a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2z"
        fill="#3f8f5a"
      />
      <path d="m24.5 30 4-4L40 34v0a2 2 0 0 1-2 2H18z" fill="#2f6f46" />
    </svg>
  );
}
