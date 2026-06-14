import React from "react";

export default function UploadManagerIcon(props: SVGProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 48 48"
      width="40"
      height="40"
      {...props}
    >
      <circle cx="24" cy="24" r="20" fill="#1E293B" />

      <circle cx="24" cy="24" r="14" fill="#0F172A" />

      <path
        d="M24 29V19M20 23l4-4 4 4"
        fill="none"
        stroke="#3B82F6"
        stroke-width="2.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
  );
}
