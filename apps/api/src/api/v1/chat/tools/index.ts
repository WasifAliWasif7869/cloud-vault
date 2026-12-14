import { generateImageTool } from "./generate-image.js";
import { platformGuideTool } from "./platform-guide.js";
import { recentActivityTool } from "./recent-activity.js";
import { searchFilesTool } from "./search-files.js";
import { showActionTool } from "./show-action.js";
import { storageBreakdownTool } from "./storage-breakdown.js";

export const CHAT_TOOLS = [
  searchFilesTool,
  generateImageTool,
  showActionTool,
  storageBreakdownTool,
  recentActivityTool,
  platformGuideTool,
];
