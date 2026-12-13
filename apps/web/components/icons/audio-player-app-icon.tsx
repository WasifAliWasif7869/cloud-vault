import { SVGProps } from "react";

export default function AudioPlayerAppIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 48 48"
      width="40"
      height="40"
      {...props}
    >
      <defs>
        <linearGradient
          id="audioPlayerBody"
          x1="0%"
          y1="0%"
          x2="100%"
          y2="100%"
        >
          <stop offset="0%" stopColor="#f0a0e8" />
          <stop offset="55%" stopColor="#b54fc6" />
          <stop offset="100%" stopColor="#77216f" />
        </linearGradient>
      </defs>
      <rect
        x="5"
        y="5"
        width="38"
        height="38"
        rx="10"
        fill="url(#audioPlayerBody)"
      />
      <path
        d="M5 15a10 10 0 0 1 10-10h18a10 10 0 0 1 10 10v2H5z"
        fill="#fff"
        opacity=".14"
      />
      <path
        d="M30 12.6v14.15a4.25 4.25 0 1 1-2.5-3.87V17.2l-8.5 1.9v10.65a4.25 4.25 0 1 1-2.5-3.87V16.2a1.5 1.5 0 0 1 1.17-1.46l10.5-2.35A1.5 1.5 0 0 1 30 12.6"
        fill="#fff"
      />
      <rect
        x="33.5"
        y="22"
        width="2.4"
        height="9"
        rx="1.2"
        fill="#fff"
        opacity=".85"
      />
      <rect
        x="37.4"
        y="19"
        width="2.4"
        height="15"
        rx="1.2"
        fill="#fff"
        opacity=".6"
      />
    </svg>
  );
}
