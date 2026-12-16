"use client";

import { Tabs } from "@cloudvault/ui/components/tabs";
import { parseAsString, useQueryState } from "nuqs";
import { ComponentProps } from "react";

type QueryTabsProps = Omit<
  ComponentProps<typeof Tabs>,
  "value" | "defaultValue" | "onValueChange" | "onChange"
> & {
  queryKey?: string;
  defaultValue: string;
  onChange?: (newValue: string) => void;
};

export function QueryTabs({
  queryKey = "tab",
  defaultValue,
  children,
  onChange,
  ...props
}: QueryTabsProps) {
  const [value, setValue] = useQueryState(
    queryKey,
    parseAsString.withDefault(defaultValue),
  );

  return (
    <Tabs
      value={value}
      onValueChange={(next) => {
        setValue(String(next));
        onChange?.(next);
      }}
      {...props}
    >
      {children}
    </Tabs>
  );
}
