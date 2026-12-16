"use client";

import { useFormContext } from "@/components/shared/form";
import { InputGroupTextarea } from "@cloudvault/ui/components/input-group";
import { useId } from "react";
import type { MessageFormValues } from "../../schemas/message.schema";

export default function MessageField() {
  const {
    register,
    formState: { errors },
  } = useFormContext<MessageFormValues>();
  const id = useId();
  const errorId = `${id}-error`;
  const error = errors.content?.message;

  return (
    <>
      <label htmlFor={id} className="sr-only">
        Message
      </label>
      <InputGroupTextarea
        id={id}
        rows={1}
        autoFocus
        placeholder="Ask anything, or attach a file and ask about it…"
        aria-invalid={!!error || undefined}
        aria-describedby={error ? errorId : undefined}
        className="max-h-48 min-h-12 px-3 pt-3"
        {...register("content")}
        onKeyDown={(event) => {
          if (event.key !== "Enter" || event.shiftKey) return;
          if (event.nativeEvent.isComposing) return;
          event.preventDefault();
          event.currentTarget.form?.requestSubmit();
        }}
      />
      {error ? (
        <p
          id={errorId}
          role="alert"
          className="w-full px-3 text-xs text-destructive-text"
        >
          {error}
        </p>
      ) : null}
    </>
  );
}
