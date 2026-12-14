import type {
  ChatAttachment,
  ChatBlock,
  ChatProviderId,
  PendingAttachment,
} from "@/features/shared/applications/ai-chat/lib/chat";
import { create } from "zustand";

export interface ChatStream {
  chatId: string | null;
  content: string;
  attachments: ChatAttachment[];
  accepted: boolean;
  provider: { provider: ChatProviderId; label: string; model: string } | null;
  failedProviders: ChatProviderId[];
  text: string;
  toolStatus: string | null;
  blocks: ChatBlock[];
  startedAt: number;
  firstTokenAt: number | null;
  controller: AbortController;
}

interface AiChatStore {
  draft: { content: string; version: number };
  attachments: PendingAttachment[];
  pickerOpen: boolean;
  pickerSelection: Map<string, PendingAttachment>;
  stream: ChatStream | null;
  renamingChatId: string | null;
  setRenamingChatId: (renamingChatId: string | null) => void;
  setDraftContent: (content: string) => void;
  restoreDraft: (content: string, attachments: PendingAttachment[]) => void;
  addAttachments: (attachments: PendingAttachment[]) => void;
  removeAttachment: (key: string) => void;
  clearAttachments: () => void;
  setPickerOpen: (pickerOpen: boolean) => void;
  togglePickerSelection: (attachment: PendingAttachment) => void;
  startStream: (stream: ChatStream) => void;
  updateStream: (update: (stream: ChatStream) => Partial<ChatStream>) => void;
  endStream: () => void;
}

export const useAiChatStore = create<AiChatStore>()((set) => ({
  draft: { content: "", version: 0 },
  attachments: [],
  pickerOpen: false,
  pickerSelection: new Map(),
  stream: null,
  renamingChatId: null,

  setRenamingChatId: (renamingChatId) => set({ renamingChatId }),

  setDraftContent: (content) =>
    set((state) => ({
      draft: { content, version: state.draft.version + 1 },
    })),

  restoreDraft: (content, attachments) =>
    set((state) => ({
      draft: { content, version: state.draft.version + 1 },
      attachments,
    })),

  addAttachments: (attachments) =>
    set((state) => {
      const byKey = new Map(state.attachments.map((item) => [item.key, item]));
      for (const attachment of attachments)
        byKey.set(attachment.key, attachment);
      return { attachments: [...byKey.values()] };
    }),

  removeAttachment: (key) =>
    set((state) => ({
      attachments: state.attachments.filter((item) => item.key !== key),
    })),

  clearAttachments: () => set({ attachments: [] }),

  setPickerOpen: (pickerOpen) =>
    set({ pickerOpen, pickerSelection: new Map() }),

  togglePickerSelection: (attachment) =>
    set((state) => {
      const pickerSelection = new Map(state.pickerSelection);
      if (pickerSelection.has(attachment.key)) {
        pickerSelection.delete(attachment.key);
      } else {
        pickerSelection.set(attachment.key, attachment);
      }
      return { pickerSelection };
    }),

  startStream: (stream) => set({ stream }),

  updateStream: (update) =>
    set((state) =>
      state.stream
        ? { stream: { ...state.stream, ...update(state.stream) } }
        : {},
    ),

  endStream: () => set({ stream: null }),
}));
