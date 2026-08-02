import type { LucideIcon } from "lucide-react";
import IconChip, { type IconChipProps } from "@/components/shared/icon-chip";
import SurfaceCard from "./surface-card";

interface FeatureCardProps {
  icon: LucideIcon;
  tone: IconChipProps["tone"];
  title: string;
  children: string;
}

export default function FeatureCard({
  icon: Icon,
  tone,
  title,
  children,
}: FeatureCardProps) {
  return (
    <SurfaceCard className="gap-4 transition-colors hover:border-border/80 hover:bg-muted/60">
      <IconChip tone={tone}>
        <Icon />
      </IconChip>
      <div className="flex flex-col gap-2">
        <h3 className="text-base text-foreground-strong">{title}</h3>
        <p className="text-sm/relaxed text-pretty text-muted-foreground">
          {children}
        </p>
      </div>
    </SurfaceCard>
  );
}
