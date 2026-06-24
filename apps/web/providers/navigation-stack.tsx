"use client";
import { useNavigationStack } from "@/stores/use-navigation-stack";
import { Route } from "next";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect } from "react";

export default function NavigationStack() {
  const pathname = usePathname() as Route;
  const searchParams = useSearchParams().toString();
  const pushPath = useNavigationStack((state) => state.pushPath);
  useEffect(() => {
    pushPath(pathname, searchParams);
  }, [pathname, searchParams, pushPath]);
  return null;
}
