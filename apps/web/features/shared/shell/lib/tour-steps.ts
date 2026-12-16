import type { FeatureFlags, FeatureKey } from "@cloudvault/settings";
import type { DriveStep } from "driver.js";

export const TOUR_START_DELAY_MS = 800;
export const TOUR_WAIT_FOR_WINDOW_MS = 4000;

export interface TourStepData {
  app?: string;
  feature?: FeatureKey;
}

const inWindow = (appId: string, selector: string) =>
  `[data-window-id="${appId}"] ${selector}`;

const loadedWindow = (appId: string, content: string) =>
  `[data-window-id="${appId}"]:has(${content})`;

const onDesktop = (appId: string) => `[data-desktop-app="${appId}"]`;

const openApp = (app: string, feature?: FeatureKey): Partial<DriveStep> => ({
  data: { app, feature } satisfies TourStepData,
  waitForElement: TOUR_WAIT_FOR_WINDOW_MS,
});

const smartSearchDescription = (features: FeatureFlags) =>
  `Search by meaning, not just file names. Describe what you're looking for, like "a dog on the beach" or "the invoice from March", and it finds matching documents, things said in audio and video, and objects in photos and video scenes. ${features.dictation ? "Use the microphone to search by voice, filter" : "Filter"} by type, and jump straight to the moment in a video where it happens.`;

const aiChatDescription = (features: FeatureFlags) =>
  [
    "Ask anything, or attach a file from CloudVault or your computer and ask about it.",
    features.dictation && "Dictate with the microphone.",
    features.imageGeneration &&
      "Ask it to generate images and save them to your vault.",
    "Find past chats in the sidebar. The assistant can also find your files and open apps for you.",
  ]
    .filter(Boolean)
    .join(" ");

const isStepEnabled = (step: DriveStep, features: FeatureFlags) => {
  const feature = (step.data as TourStepData | undefined)?.feature;
  return !feature || features[feature];
};

export const getTourSteps = (features: FeatureFlags) => {
  const steps: DriveStep[] = [
    {
      popover: {
        title: "Welcome to CloudVault",
        showButtons: ["next", "close"],
        description:
          "CloudVault works like a desktop: your files, a web browser, AI search and an AI assistant each open in their own window. This quick tour shows where everything lives. You can leave at any time with Esc.",
      },
    },
    {
      element: 'nav[aria-label="Desktop"]',
      popover: {
        title: "Desktop apps",
        description:
          "Every app is on your desktop. Double-click an icon, or select it and press Enter, to open it. Drag icons to arrange them the way you like, and right-click the desktop to reset them.",
        side: "right",
      },
    },
    {
      element: '[data-tour="dock"]',
      popover: {
        title: "Dock",
        description:
          "The dock shows only what you have open: apps and files such as photos, videos or PDFs. Click an icon to bring it forward, click again to minimize it, and drag icons to reorder them. Right-click an icon to switch between its windows. The grid button at the top shows every app.",
        side: "right",
      },
    },
    {
      element: '[data-tour="activities"]',
      popover: {
        title: "Activities",
        description:
          "Lost a window? Activities shows all your open windows side by side, plus every app, so you can jump straight to what you need.",
        side: "bottom",
      },
    },
    {
      element: '[data-tour="status-area"]',
      popover: {
        title: "Status bar",
        description:
          "See at a glance whether Google Drive is connected and whether you're online.",
        side: "bottom",
        align: "end",
      },
    },
    {
      element: '[data-tour="notifications"]',
      popover: {
        title: "Notifications",
        description:
          "Follow your files as they're processed, see when videos are ready, and get security and billing alerts. Notifications stay here until you mark them as read, and if something fails, such as a video or a Google Drive sync, you can retry it from here.",
        side: "bottom",
        align: "end",
      },
    },
    {
      element: '[data-tour="account-menu"]',
      popover: {
        title: "Your account",
        description:
          "Your name, email and plan live here, along with Account settings and Sign out. You can replay this tour from this menu at any time.",
        side: "bottom",
        align: "end",
      },
    },
    {
      ...openApp("files"),
      element: loadedWindow("files", '[data-tour="places"]'),
      popover: {
        title: "Files",
        description:
          "Files is your file manager. Drag the title bar to move a window, double-click it to maximize, and drag the edges to resize. Right-click any file to open, download, move, rename or delete it, and drop files from your computer straight into a folder to upload them.",
        side: "left",
      },
    },
    {
      ...openApp("files"),
      element: inWindow("files", '[data-tour="places"]'),
      popover: {
        title: "Places",
        description:
          "<b>My Files</b> holds everything you've uploaded. <b>Recent</b> shows what you used lately, <b>Trashed</b> lets you restore deleted files, <b>Activity</b> is a log of everything that happened in your account, and <b>Google Drive</b> brings in your Drive files once it's connected.",
        side: "right",
      },
    },
    {
      ...openApp("files"),
      element: inWindow("files", '[data-tour="files-headerbar"]'),
      popover: {
        title: "Toolbar",
        description:
          "Go back and forward, jump to any folder in the path, and search by file name. Create folders and <b>Upload</b> files here; uploads and downloads show their progress in a panel at the bottom-right. Sort, switch between grid and list, and open the keyboard shortcuts list.",
        side: "bottom",
      },
    },
    {
      ...openApp("files"),
      element: inWindow("files", '[data-tour="storage"]'),
      popover: {
        title: "Storage",
        description:
          "How much of your plan's storage you've used. Need more room? Upgrade your plan in Account Settings.",
        side: "right",
        align: "end",
      },
    },
    {
      ...openApp("smart-search", "smartSearch"),
      element: loadedWindow("smart-search", "form"),
      popover: {
        title: "Smart Search",
        description: smartSearchDescription(features),
        side: "left",
      },
    },
    {
      ...openApp("ai-chat", "aiChat"),
      element: loadedWindow("ai-chat", "form"),
      popover: {
        title: "Chat with AI",
        description: aiChatDescription(features),
        side: "left",
      },
    },
    {
      data: { feature: "browser" } satisfies TourStepData,
      element: onDesktop("browser"),
      popover: {
        title: "Browser",
        description:
          "A secure web browser that runs in the cloud. Choose <b>Persistent</b> to keep your tabs and logins, or <b>Anonymous</b> to leave no trace. Save files from the web straight into CloudVault, and attach your CloudVault files to websites.",
        side: "right",
      },
    },
    {
      element: onDesktop("analytics"),
      popover: {
        title: "Analytics",
        description:
          "Charts of your vault: how much you store, what's growing, which file types take the most space, your largest files and how much space duplicates saved.",
        side: "right",
      },
    },
    {
      element: onDesktop("account-settings"),
      popover: {
        title: "Account Settings",
        description:
          "Edit your profile, change or cancel your plan, update your password, sign out other devices and choose which notifications you get.",
        side: "right",
      },
    },
    {
      popover: {
        title: "You're all set",
        description:
          "Start by opening Files and uploading something. You can replay this tour from the account menu in the top-right corner.",
      },
    },
  ];

  return steps.filter((step) => isStepEnabled(step, features));
};
