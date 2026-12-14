import ChatList from "./chat-list";
import NewChatButton from "./new-chat-button";

export default function ChatSidebar() {
  return (
    <aside className="flex w-64 shrink-0 flex-col border-r border-border bg-surface-1">
      <div className="p-2">
        <NewChatButton />
      </div>
      <nav
        aria-label="Chat history"
        className="min-h-0 flex-1 overflow-y-auto border-t border-border p-2"
      >
        <ChatList />
      </nav>
    </aside>
  );
}
