"use client";

import { Button } from "@cloudvault/ui/components/button";
import Hint from "@/components/shared/hint";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@cloudvault/ui/components/dropdown-menu";
import {
  SortField,
  useFilesView,
} from "@/features/my-files/hooks/use-files-view";
import { ArrowDownAZIcon, ArrowDownIcon, ArrowUpAZIcon } from "lucide-react";
import { SORT_OPTIONS } from "./sort-options";

const LABEL_CLASS =
  "px-2 pt-1.5 pb-1 text-[0.6875rem] font-semibold tracking-widest uppercase";
const ITEM_CLASS =
  "gap-2.5 px-2 py-1.5 transition-colors duration-(--duration-fast) ease-out-quad data-checked:text-primary-text data-checked:*:[svg]:text-primary-text [&>svg]:text-muted-foreground";

export default function SortMenu() {
  const { sort, order, setSort, setOrder } = useFilesView();
  const active = SORT_OPTIONS[sort];

  return (
    <DropdownMenu>
      <Hint
        label={`Sort by ${active.label.toLowerCase()}, ${active[order].toLowerCase()}`}
      >
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`Sort by ${active.label}, ${active[order]}`}
              className="data-popup-open:bg-secondary"
            />
          }
        >
          {order === "asc" ? <ArrowDownAZIcon /> : <ArrowUpAZIcon />}
        </DropdownMenuTrigger>
      </Hint>
      <DropdownMenuContent align="end" className="w-56 p-1.5">
        <DropdownMenuRadioGroup
          value={sort}
          onValueChange={(value) => setSort(value as SortField)}
        >
          <DropdownMenuLabel className={LABEL_CLASS}>Sort by</DropdownMenuLabel>
          {Object.entries(SORT_OPTIONS).map(([field, { label, Icon }]) => (
            <DropdownMenuRadioItem
              key={field}
              value={field}
              className={ITEM_CLASS}
            >
              <Icon />
              {label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator className="my-1.5" />
        <DropdownMenuRadioGroup
          value={order}
          onValueChange={(value) => setOrder(value as "asc" | "desc")}
        >
          <DropdownMenuLabel className={LABEL_CLASS}>Order</DropdownMenuLabel>
          {(["asc", "desc"] as const).map((direction) => (
            <DropdownMenuRadioItem
              key={direction}
              value={direction}
              className={ITEM_CLASS}
            >
              <ArrowDownIcon
                data-desc={direction === "desc" || undefined}
                className="transition-transform duration-(--duration-fast) ease-out-quad data-desc:rotate-180"
              />
              {active[direction]}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
