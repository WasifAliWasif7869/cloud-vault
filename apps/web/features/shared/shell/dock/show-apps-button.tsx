"use client";

import { useActivitiesOverlay } from "@/stores/use-activities-overlay";
import { LayoutGridIcon } from "lucide-react";
import DockItem from "./dock-item";

export default function ShowAppsButton() {
  const open = useActivitiesOverlay((state) => state.open);
  const toggle = useActivitiesOverlay((state) => state.toggle);

  return (
    <DockItem
      label="Show apps"
      icon={<LayoutGridIcon />}
      focused={open}
      onClick={toggle}
    />
  );
}
