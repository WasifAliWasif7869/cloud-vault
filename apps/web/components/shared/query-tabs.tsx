"use client";

import { Tabs } from "@/components/ui/tabs";
import { parseAsString, useQueryState } from "nuqs";
import { ComponentProps } from "react";

type QueryTabsProps = Omit<
  ComponentProps<typeof Tabs>,
  "value" | "defaultValue" | "onValueChange"
> & {
  queryKey?: string;
  defaultValue: string;
};

export function QueryTabs({
  queryKey = "tab",
  defaultValue,
  children,
  ...props
}: QueryTabsProps) {
  const [value, setValue] = useQueryState(
    queryKey,
    parseAsString.withDefault(defaultValue),
  );

  return (
    <Tabs
      value={value}
      onValueChange={(next) => setValue(String(next))}
      {...props}
    >
      {children}
    </Tabs>
  );
}
