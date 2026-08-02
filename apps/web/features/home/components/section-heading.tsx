import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import Eyebrow from "./eyebrow";

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  centered?: boolean;
  className?: string;
  children: ReactNode;
}

export default function SectionHeading({
  eyebrow,
  title,
  centered,
  className,
  children,
}: SectionHeadingProps) {
  return (
    <div
      data-centered={centered || undefined}
      className={cn(
        "reveal flex max-w-2xl flex-col gap-4 data-centered:mx-auto data-centered:items-center data-centered:text-center",
        className,
      )}
    >
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 className="text-3xl text-balance sm:text-4xl">{title}</h2>
      <p className="text-base/relaxed text-pretty text-muted-foreground">
        {children}
      </p>
    </div>
  );
}
