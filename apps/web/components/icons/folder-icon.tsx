import { cva, type VariantProps } from "class-variance-authority";
import { SVGProps } from "react";

import { cn } from "@/lib/utils";

/**
 * Reusable filled folder icon. Color is driven by a token-backed variant
 * (`text-folder-*`) so the file/folder grid can render colored folders
 * via `<FolderIcon variant="amber" />` without repeating raw colors.
 */
const folderIconVariants = cva("", {
  variants: {
    variant: {
      amber: "text-folder-amber",
      green: "text-folder-green",
      cyan: "text-folder-cyan",
      blue: "text-folder-blue",
      red: "text-folder-red",
      purple: "text-folder-purple",
    },
  },
  defaultVariants: {
    variant: "blue",
  },
});

export type FolderIconProps = SVGProps<SVGSVGElement> &
  VariantProps<typeof folderIconVariants>;

export default function FolderIcon({
  variant,
  className,
  ...props
}: FolderIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="currentColor"
      className={cn(folderIconVariants({ variant }), className)}
      {...props}
    >
      <path d="M10 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z" />
    </svg>
  );
}

export { folderIconVariants };
