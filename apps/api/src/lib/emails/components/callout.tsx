import type { ReactNode } from "react";
import { Section, Text } from "react-email";

type CalloutTone = "neutral" | "success" | "warning" | "destructive";

const toneClasses: Record<CalloutTone, { border: string; background: string; text: string }> = {
  neutral: { border: "border-border-strong", background: "bg-surface-strong", text: "text-foreground" },
  success: { border: "border-success", background: "bg-success-muted", text: "text-success" },
  warning: { border: "border-warning", background: "bg-warning-muted", text: "text-warning" },
  destructive: { border: "border-destructive", background: "bg-destructive-muted", text: "text-destructive" },
};

type CalloutProps = {
  tone?: CalloutTone;
  children: ReactNode;
};

export const Callout = ({ tone = "neutral", children }: CalloutProps) => {
  const tokens = toneClasses[tone];

  return (
    <Section
      className={`my-[24px] rounded-[10px] border-0 border-l-[3px] border-solid ${tokens.border} ${tokens.background} px-[18px] py-[14px]`}
    >
      <Text className={`m-0 text-[13px] leading-[21px] ${tokens.text}`}>{children}</Text>
    </Section>
  );
};
