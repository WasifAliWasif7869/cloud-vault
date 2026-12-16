"use client";

import {
  formatAmount,
  MIN_PAID_PRICE,
  PLAN_CURRENCY,
  type PlanId,
} from "@cloudvault/settings";
import { BanknoteIcon } from "lucide-react";
import InputField from "@/components/shared/input-field";
import InputWithIcon from "@/components/shared/input-with-icon";
import SwitchField from "@/components/shared/switch-field";
import PriceChangeNotice from "./price-change-notice";

export default function PlanBasicsFields({ planId }: { planId: PlanId }) {
  const isFree = planId === "free";

  return (
    <div className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
      <InputField name="name" label="Name" autoComplete="off" required />
      <div className="flex flex-col gap-2">
        <InputWithIcon
          name="price"
          icon={<BanknoteIcon />}
          label={isFree ? "Price" : `Price per month (${PLAN_CURRENCY})`}
          autoComplete="off"
          disabled={isFree}
          description={
            isFree
              ? "The Free plan is always free."
              : `Whole rupees. At least ${formatAmount(MIN_PAID_PRICE)}.`
          }
        />
        <PriceChangeNotice planId={planId} />
      </div>
      <div className="sm:col-span-2">
        <InputField
          name="tagline"
          label="Tagline"
          placeholder="One short line under the plan name"
          autoComplete="off"
        />
      </div>
      <SwitchField
        name="enabled"
        label="Offered to new subscribers"
        description={
          isFree
            ? "New accounts start on Free, so it's always on."
            : "Turn off to hide it from pricing. Current subscribers keep it."
        }
        disabled={isFree}
        className="sm:col-span-2"
      />
    </div>
  );
}
