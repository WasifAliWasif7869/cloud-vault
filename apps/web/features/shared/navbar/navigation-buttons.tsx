import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight } from "lucide-react";
import React from "react";

export default function NavigationButtons() {
  return (
    <div className="flex shrink-0">
      <Button variant="ghost" size="icon-sm">
        <ArrowLeft />
      </Button>
      <Button variant="ghost" size="icon-sm">
        <ArrowRight />
      </Button>
    </div>
  );
}
