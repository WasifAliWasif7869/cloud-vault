"use client";

import { Button, ButtonProps } from "../ui/button";
import { useFormContext } from "./form";
import Loader from "./loader";

export default function FormButton(props: ButtonProps) {
  const { disabled, isPending, formState } = useFormContext();
  const isSubmitButton = props.type === "submit";
  const disableSubmit = isSubmitButton && !formState.isDirty;
  return (
    <Button disabled={disabled || disableSubmit} {...props}>
      {isPending ? <Loader /> : props.children}
    </Button>
  );
}
