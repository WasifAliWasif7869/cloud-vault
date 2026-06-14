import { SVGProps } from "react";

import { cn } from "@/lib/utils";

export default function NewFolderIcon({
  className,
  ...props
}: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("text-folder-amber", className)}
      {...props}
    >
      <path d="M4 6c0-1.1.9-2 2-2h4l2 2h8c1.1 0 2 .9 2 2v10c0 1.1-.9 2-2 2H6c-1.1 0-2-.9-2-2V6z" />

      <path d="M12 10v6" />
      <path d="M9 13h6" />
    </svg>
  );
}
