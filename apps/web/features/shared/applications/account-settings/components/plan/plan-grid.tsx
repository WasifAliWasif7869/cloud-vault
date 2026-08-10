import { PLAN_LIST } from "@/lib/plans";
import PlanCard from "./plan-card";
import PlanCta from "./plan-cta";

export default function PlanGrid() {
  return (
    <div className="@container">
      <div className="grid grid-cols-1 items-stretch gap-6 @xl:grid-cols-2 @4xl:grid-cols-3">
        {PLAN_LIST.map((plan) => (
          <PlanCard key={plan.id} plan={plan}>
            <PlanCta plan={plan} />
          </PlanCard>
        ))}
      </div>
    </div>
  );
}
