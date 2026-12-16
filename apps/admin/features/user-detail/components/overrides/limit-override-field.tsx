"use client";

import BytesField from "@/features/shared/components/limits/bytes-field";
import QuotaField from "@/features/shared/components/limits/quota-field";
import InputField from "@/components/shared/input-field";
import SelectField from "@/components/shared/select-field";
import {
  formatLimitValue,
  type LimitField,
} from "@/features/shared/lib/limits";
import { useUserDetail } from "../../hooks/use-user-detail";
import { browserOverrideOptions } from "../../lib/limit-overrides";

export default function LimitOverrideField({ field }: { field: LimitField }) {
  const { data } = useUserDetail();
  if (!data) return null;
  const planValue = data.planLimits[field.key];
  const placeholder = `Plan: ${formatLimitValue(field.key, planValue)}`;

  switch (field.kind) {
    case "bytes":
      return (
        <BytesField
          name={field.key}
          label={field.label}
          placeholder={placeholder}
        />
      );
    case "quota":
      return (
        <QuotaField
          name={field.key}
          label={field.label}
          placeholder={placeholder}
        />
      );
    case "toggle":
      return (
        <SelectField
          name={field.key}
          label={field.label}
          options={browserOverrideOptions(Boolean(planValue))}
          className="w-full"
        />
      );
    default:
      return (
        <InputField
          name={field.key}
          label={field.label}
          placeholder={placeholder}
          autoComplete="off"
        />
      );
  }
}
