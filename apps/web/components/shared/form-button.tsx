"use client";

import { Button, ButtonProps } from "../ui/button";
import { useFormContext } from "./form";

export default function FormButton(props: ButtonProps) {
  const { disabled } = useFormContext();
  return <Button disabled={disabled} {...props} />;
}
