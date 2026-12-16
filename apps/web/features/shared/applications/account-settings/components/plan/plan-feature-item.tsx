import { Check } from "lucide-react";

export default function PlanFeatureItem({ children }: { children: string }) {
  return (
    <li className="flex items-start gap-2.5 text-sm text-foreground">
      <Check className="mt-0.5 size-4 shrink-0 text-primary-text" />
      <span className="text-pretty">{children}</span>
    </li>
  );
}
