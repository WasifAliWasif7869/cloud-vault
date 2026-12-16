"use client";

import { Button, ButtonProps } from "@cloudvault/ui/components/button";
import { useFormContext } from "./form";
import Loader from "./loader";

interface FormButtonProps extends ButtonProps {
  requireDirty?: boolean;
}

export default function FormButton({
  requireDirty = true,
  ...props
}: FormButtonProps) {
  const { disabled, isPending, formState } = useFormContext();
  const isSubmitButton = props.type === "submit";
  const showSpinner = isPending && isSubmitButton;
  const gatedByDirty = isSubmitButton && requireDirty && !formState.isDirty;

  return (
    <Button
      {...props}
      disabled={disabled || props.disabled || gatedByDirty}
      aria-busy={showSpinner || undefined}
    >
      {showSpinner && <Loader className="grow-0" />}
      {props.children}
    </Button>
  );
}
