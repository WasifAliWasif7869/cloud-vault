import { formatAmount } from "@cloudvault/settings";
import z from "zod";
import { getPlans, type Plan } from "../../../../config/plans.js";
import { formatBytes } from "../../../../lib/global-functions.js";
import { defineChatTool } from "../chat-tools.shared.js";

const GUIDE = `CloudVault is a desktop-style workspace in the browser. Apps open as windows from the dock and the desktop; the Activities button at the top left shows every open window.

- Files: the main file manager. Its sidebar has My Files, Recent, Trashed and Activity, plus Google Drive under Locations, with storage usage at the bottom. Upload with the upload button or by dragging files onto the window, create folders, rename, move, download single files or a selection as a ZIP, trash and restore. It has grid and list views, sorting and keyboard shortcuts (shortcuts button in the header). Files open in built-in viewers for images, video, audio, PDF, Word, spreadsheets and CSV, Markdown and plain text.
- Google Drive: link Google Drive accounts from Files → Google Drive; their files sync into CloudVault.
- Browser: an isolated proxy browser for browsing the web safely; downloads can be saved straight into CloudVault.
- Smart Search: finds files by meaning across file names, text inside documents, speech in videos and audio, and what appears in images.
- Chat with AI: this assistant. It can answer questions about attached files, find files, create images, and explain the account.
- Analytics: storage breakdown by type, largest files, growth over time and space saved by duplicate detection.
- Account Settings (from the dock or the system menu at the top right): Profile, Plan (subscribe, switch, cancel or resume a plan and update the payment card), Security (change password), Devices (signed-in sessions; sign out one device or all of them) and Notifications (email and in-app alerts). Danger Zone deletes the account and everything in it.`;

const planSummary = ({ name, price, billingPeriod, totalStorageBytes, features }: Plan) => {
  const cost = price ? `${formatAmount(price)} per ${billingPeriod}` : "free";
  return `- ${name}: ${cost}, ${formatBytes(totalStorageBytes, 0)} storage. ${features.join("; ")}.`;
};

export const platformGuideTool = defineChatTool({
  name: "get_platform_guide",
  description:
    "Get CloudVault's app guide and plan list. Use it when the user asks what CloudVault can do, where to find a feature or setting, how something works in the app, or what the plans include and cost.",
  status: "Looking up CloudVault help…",
  schema: z.object({}),
  run: async () => ({
    content: `${GUIDE}\n\nPlans:\n${getPlans()
      .filter((plan) => plan.enabled)
      .map(planSummary)
      .join("\n")}`,
  }),
});
