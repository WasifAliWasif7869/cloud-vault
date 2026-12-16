import { LIMIT_FIELDS } from "@/features/shared/lib/limits";
import PlanLimitField from "./plan-limit-field";

export default function PlanLimitsFields() {
  return (
    <div className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
      {LIMIT_FIELDS.map((field) => (
        <PlanLimitField key={field.key} field={field} />
      ))}
    </div>
  );
}
