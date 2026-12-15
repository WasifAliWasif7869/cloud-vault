"use client";

import { ActionMenuItem } from "@/components/shared/action-menu";
import { Compass } from "lucide-react";
import { useProductTour } from "../hooks/use-product-tour";

export default function TakeTourMenuItem() {
  const { start } = useProductTour();

  return (
    <ActionMenuItem
      onClick={start}
      size="lg"
      className="w-full justify-start px-2.5"
    >
      <Compass />
      <span>Take the tour</span>
    </ActionMenuItem>
  );
}
