import { useGetProfile } from "@/hooks/use-get-profile";
import { usePublicSettings } from "@/hooks/use-public-settings";
import { MAX_ATTACHMENTS, MAX_MESSAGE_LENGTH } from "../lib/chat";

export const useChatLimits = () => {
  const { data: settings } = usePublicSettings();
  const { data: profile } = useGetProfile();

  return {
    maxMessageLength:
      settings?.settings.chat.messageMaxLength ?? MAX_MESSAGE_LENGTH,
    maxAttachments:
      profile?.user.limits.chatAttachmentsPerMessage ?? MAX_ATTACHMENTS,
  };
};
