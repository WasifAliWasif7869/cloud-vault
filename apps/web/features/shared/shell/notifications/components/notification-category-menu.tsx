"use client";

import { Button } from "@cloudvault/ui/components/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@cloudvault/ui/components/dropdown-menu";
import { useNotificationsPanel } from "@/stores/use-notifications-panel";
import { ChevronDownIcon } from "lucide-react";
import {
  NOTIFICATION_CATEGORIES,
  type NotificationCategory,
} from "../lib/notifications";

const ITEM_CLASS =
  "gap-2.5 px-2 py-1.5 transition-colors duration-(--duration-fast) ease-out-quad data-checked:text-primary-text data-checked:*:[svg]:text-primary-text [&>svg]:text-muted-foreground";

export default function NotificationCategoryMenu() {
  const category = useNotificationsPanel((state) => state.category);
  const setCategory = useNotificationsPanel((state) => state.setCategory);
  const active = NOTIFICATION_CATEGORIES.find(({ id }) => id === category);

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="xs"
            aria-label={`Show ${active?.label.toLowerCase()}`}
            className="-me-2 text-muted-foreground data-popup-open:bg-secondary"
          />
        }
      >
        {active?.label}
        <ChevronDownIcon data-icon="inline-end" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48 p-1.5">
        <DropdownMenuRadioGroup
          value={category}
          onValueChange={(value) => setCategory(value as NotificationCategory)}
        >
          {NOTIFICATION_CATEGORIES.map(({ id, label, Icon }) => (
            <DropdownMenuRadioItem
              key={id}
              value={id}
              closeOnClick
              className={ITEM_CLASS}
            >
              <Icon />
              {label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
