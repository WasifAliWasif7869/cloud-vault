import InputField from "@/components/shared/input-field";
import SwitchField from "@/components/shared/switch-field";
import BytesField from "@/features/shared/components/limits/bytes-field";
import QuotaField from "@/features/shared/components/limits/quota-field";
import type { LimitField } from "@/features/shared/lib/limits";

export default function PlanLimitField({ field }: { field: LimitField }) {
  const name = `limits.${field.key}`;

  switch (field.kind) {
    case "bytes":
      return (
        <BytesField
          name={name}
          label={field.label}
          description={field.description}
        />
      );
    case "quota":
      return (
        <QuotaField
          name={name}
          label={field.label}
          description={field.description}
        />
      );
    case "toggle":
      return (
        <SwitchField
          name={name}
          label={field.label}
          description={field.description}
        />
      );
    default:
      return (
        <InputField
          name={name}
          label={field.label}
          description={field.description}
          autoComplete="off"
        />
      );
  }
}
