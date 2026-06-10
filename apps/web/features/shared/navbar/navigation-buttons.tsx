import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight } from "lucide-react";
import React from "react";

export default function NavigationButtons() {
  return (
    <div className="flex shrink-0">
      <Button
        variant="ghost"
        size="icon-sm"
        className="disabled:pointer-events-none disabled:text-muted-foreground text-foreground hover:text-foreground-lighter hover:bg-muted-background-hover"
      >
        <ArrowLeft />
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        className="disabled:pointer-events-none disabled:text-muted-foreground text-foreground hover:text-foreground-lighter hover:bg-muted-background-hover"
      >
        <ArrowRight />
      </Button>
    </div>
  );
}
