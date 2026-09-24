"use client";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SortField,
  useFilesView,
} from "@/features/my-files/hooks/use-files-view";
import { ArrowDownAZIcon, ArrowUpAZIcon } from "lucide-react";

const SORT_LABELS: Record<SortField, string> = {
  name: "Name",
  size: "Size",
  updatedAt: "Date modified",
  type: "Type",
};

export default function SortMenu() {
  const { sort, order, setSort } = useFilesView();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant="ghost" size="icon-sm" aria-label="Sort by" />}
      >
        {order === "asc" ? <ArrowDownAZIcon /> : <ArrowUpAZIcon />}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Sort by</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuRadioGroup
          value={sort}
          onValueChange={(value) => setSort(value as SortField)}
        >
          {Object.entries(SORT_LABELS).map(([field, label]) => (
            <DropdownMenuRadioItem key={field} value={field}>
              {label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
