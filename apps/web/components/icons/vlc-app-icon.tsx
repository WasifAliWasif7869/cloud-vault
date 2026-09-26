import { SVGProps } from "react";

export default function VlcAppIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 48 48"
      width="40"
      height="40"
      {...props}
    >
      <defs>
        <linearGradient id="vlcConeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#ffa031" />
          <stop offset="100%" stopColor="#f27400" />
        </linearGradient>
        <linearGradient id="vlcBaseGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#f58a12" />
          <stop offset="100%" stopColor="#d65a00" />
        </linearGradient>
      </defs>
      <path
        d="M7 38.5A3.5 3.5 0 0 1 10.5 35h27a3.5 3.5 0 0 1 3.5 3.5v.5a4 4 0 0 1-4 4H11a4 4 0 0 1-4-4z"
        fill="url(#vlcBaseGrad)"
      />
      <path
        d="M22.6 7.2a1.5 1.5 0 0 1 2.8 0L35 37H13z"
        fill="url(#vlcConeGrad)"
      />
      <path d="M20.7 15h6.6l1.47 4h-9.54z" fill="#fff" />
      <path d="M17.03 25h13.94l1.46 4H15.57z" fill="#fff" />
    </svg>
  );
}
