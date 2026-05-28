"use client";

import { Button } from "@/components/ui/button";
import { SidebarFooter as Footer, useSidebar } from "@/components/ui/sidebar";
import { ChevronsLeft, ChevronsRight } from "lucide-react";

export default function SidebarFooter() {
  const { state, toggleSidebar } = useSidebar();
  const isCollapsed = state === "collapsed";

  return (
    <Footer>
      <Button
        variant="outline"
        size="sm"
        onClick={toggleSidebar}
        aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        className="w-full group-data-[collapsible=icon]:px-0 justify-center"
      >
        {isCollapsed ? <ChevronsRight /> : <ChevronsLeft />}
        <span className="group-data-[collapsible=icon]:hidden">Collapse</span>
      </Button>
    </Footer>
  );
}
