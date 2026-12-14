import z from "zod";
import { defineChatTool } from "../chat-tools.shared.js";

const DESTINATIONS = {
  upgrade_plan: { app: "account-settings", section: "plan", label: "Upgrade plan" },
  files: { app: "files", section: null, label: "Open Files" },
  smart_search: { app: "smart-search", section: null, label: "Open Smart Search" },
  browser: { app: "browser", section: null, label: "Open Browser" },
  analytics: { app: "analytics", section: null, label: "Open Analytics" },
  profile_settings: { app: "account-settings", section: "profile", label: "Open profile settings" },
  change_password: { app: "account-settings", section: "security", label: "Change password" },
  devices: { app: "account-settings", section: "devices", label: "Manage signed-in devices" },
  notification_settings: { app: "account-settings", section: "notifications", label: "Open notification settings" },
} as const;

type Destination = keyof typeof DESTINATIONS;

export const actionDestination = (app: string, section: string | null) =>
  Object.entries(DESTINATIONS).find(([, target]) => target.app === app && target.section === section)?.[0] ?? null;

export const showActionTool = defineChatTool({
  name: "show_action",
  description:
    "Show the user a button that opens part of CloudVault. Use upgrade_plan when they want more storage, a better plan or to change or cancel their plan; use the others when they ask where something is or how to get to it.",
  status: "Preparing a shortcut…",
  schema: z.object({
    destination: z.enum(Object.keys(DESTINATIONS) as [Destination, ...Destination[]]),
  }),
  run: async ({ destination }, { blocks }) => {
    const { app, section, label } = DESTINATIONS[destination];
    const shown = blocks.some((block) => block.type === "action" && block.app === app && block.section === section);
    if (shown) return { content: `The "${label}" button is already shown.` };
    return {
      content: `A "${label}" button is now shown to the user. Mention it briefly instead of giving step-by-step directions, and don't say where it appears.`,
      block: { type: "action", app, section, label },
    };
  },
});
