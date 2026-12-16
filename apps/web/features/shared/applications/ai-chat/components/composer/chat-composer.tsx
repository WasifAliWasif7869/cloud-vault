"use client";

import { FormProvider } from "@/components/shared/form";
import {
  InputGroup,
  InputGroupAddon,
} from "@cloudvault/ui/components/input-group";
import { useAiChatStore } from "@/stores/use-ai-chat-store";
import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { useChatLimits } from "../../hooks/use-chat-limits";
import { useSendMessage } from "../../hooks/use-send-message";
import {
  createMessageSchema,
  type MessageFormValues,
} from "../../schemas/message.schema";
import AttachMenu from "./attach-menu";
import DictateButton from "./dictate-button";
import MessageField from "./message-field";
import PendingAttachments from "./pending-attachments";
import SendButton from "./send-button";
import StopButton from "./stop-button";

export default function ChatComposer() {
  const initialContent = useAiChatStore((state) => state.draft.content);
  const sendMessage = useSendMessage();
  const { maxMessageLength } = useChatLimits();
  const schema = useMemo(
    () => createMessageSchema(maxMessageLength),
    [maxMessageLength],
  );
  const form = useForm<MessageFormValues>({
    resolver: standardSchemaResolver(schema),
    defaultValues: { content: initialContent },
  });

  const onSubmit = ({ content }: MessageFormValues) => {
    if (useAiChatStore.getState().stream) return;
    form.reset({ content: "" });
    void sendMessage(content);
  };

  return (
    <FormProvider
      form={form}
      onSubmit={form.handleSubmit(onSubmit)}
      className="shrink-0 border-t border-border px-4 pt-3 pb-2"
    >
      <div className="mx-auto flex max-w-3xl flex-col gap-1.5">
        <InputGroup className="bg-card">
          <PendingAttachments />
          <MessageField />
          <InputGroupAddon align="block-end" className="justify-between">
            <AttachMenu />
            <div className="flex items-center gap-1.5">
              <DictateButton />
              <StopButton />
              <SendButton />
            </div>
          </InputGroupAddon>
        </InputGroup>
        <p className="text-center text-[0.7rem] text-muted-foreground">
          AI replies can be wrong. Check important details against your files.
        </p>
      </div>
    </FormProvider>
  );
}
