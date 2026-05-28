"use client";

import { Button, ButtonProps } from "../ui/button";
import { useFormContext } from "./form";
import Loader from "./loader";

export default function FormButton(props: ButtonProps) {
  const { disabled, isPending } = useFormContext();
  return (
    <Button disabled={disabled} {...props}>
      {isPending ? <Loader /> : props.children}
    </Button>
  );
}
