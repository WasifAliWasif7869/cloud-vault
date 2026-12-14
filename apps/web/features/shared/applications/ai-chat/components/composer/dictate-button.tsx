"use client";

import DictationButton from "@/components/shared/dictation-button";
import { useFormContext } from "@/components/shared/form";
import type { MessageFormValues } from "../../schemas/message.schema";

export default function DictateButton() {
  const { getValues, setValue, setFocus } = useFormContext<MessageFormValues>();

  return (
    <DictationButton
      onTranscript={(text) => {
        const current = getValues("content").trimEnd();
        setValue("content", current ? `${current} ${text}` : text, {
          shouldDirty: true,
        });
        setFocus("content");
      }}
    />
  );
}
