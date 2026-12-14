import AttachmentChip from "../attachment-chip";
import type { ChatMessage } from "../../lib/chat";
import AttachmentChips from "./attachment-chips";
import UserBubble from "./user-bubble";

export default function UserMessage({ message }: { message: ChatMessage }) {
  return (
    <UserBubble content={message.content}>
      {message.attachments.length ? (
        <AttachmentChips>
          {message.attachments.map((attachment, index) => (
            <AttachmentChip
              key={`${attachment.name}-${index}`}
              name={attachment.name}
              size={attachment.size}
              source={attachment.source}
              truncated={attachment.truncated}
            />
          ))}
        </AttachmentChips>
      ) : null}
    </UserBubble>
  );
}
