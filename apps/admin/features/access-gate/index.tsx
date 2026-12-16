"use client";

import type { ReactNode } from "react";
import { useAdminSession } from "@/hooks/use-admin-session";
import GateLoading from "./components/gate-loading";
import SessionErrorScreen from "./components/session-error-screen";
import StepUpScreen from "./components/step-up/step-up-screen";

export default function AccessGate({ children }: { children: ReactNode }) {
  const { data, error, isPending } = useAdminSession();

  if (isPending) return <GateLoading />;
  if (error) return <SessionErrorScreen error={error} />;
  if (!data.verified) return <StepUpScreen />;

  return children;
}
