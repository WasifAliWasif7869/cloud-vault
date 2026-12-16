import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@cloudvault/ui/components/card";
import type { ReactNode } from "react";
import IconChip, { type IconChipProps } from "@/components/shared/icon-chip";

export default function GateCard({
  icon,
  tone = "brand",
  title,
  description,
  children,
}: {
  icon: ReactNode;
  tone?: IconChipProps["tone"];
  title: string;
  description: ReactNode;
  children?: ReactNode;
}) {
  return (
    <Card className="gap-5 py-6">
      <CardHeader className="gap-3 px-6">
        <IconChip tone={tone}>{icon}</IconChip>
        <CardTitle className="text-lg font-semibold text-foreground-strong">
          {title}
        </CardTitle>
        <CardDescription className="text-pretty">{description}</CardDescription>
      </CardHeader>
      {children && (
        <CardContent className="flex flex-col gap-4 px-6">{children}</CardContent>
      )}
    </Card>
  );
}
