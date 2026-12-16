import { Badge } from "@cloudvault/ui/components/badge";
import type { PlanId } from "@cloudvault/settings";
import { PLAN_BADGE_VARIANT } from "@/lib/plans";

export default function PlanBadge({
  planId,
  name,
}: {
  planId: PlanId;
  name: string;
}) {
  return <Badge variant={PLAN_BADGE_VARIANT[planId]}>{name}</Badge>;
}
