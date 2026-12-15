import BrowserAppIcon from "@/components/icons/browser-app-icon";
import Logo from "@/components/icons/logo";
import SettingsAppIcon from "@/components/icons/settings-app-icon";
import type { WindowColor } from "@/lib/floating-window-constants";
import type { WindowRect } from "@/stores/use-windows-store";
import { BarChart2, BotMessageSquare, Sparkles } from "lucide-react";
import Loader from "@/components/shared/loader";
import dynamic from "next/dynamic";
import type { ComponentType, ReactNode } from "react";
import FilesWindowBody from "../files-window/files-window-body";

const loading = () => <Loader size="lg" />;

const BrowserApp = dynamic(
  () => import("@/features/shared/applications/browser"),
  { ssr: false, loading },
);

const Analytics = dynamic(() => import("@/features/analytics"), {
  ssr: false,
  loading,
});

const SemanticSearch = dynamic(
  () => import("@/features/shared/applications/semantic-search"),
  { ssr: false, loading },
);

const AiChat = dynamic(() => import("@/features/shared/applications/ai-chat"), {
  ssr: false,
  loading,
});

const AccountSettings = dynamic(
  () => import("@/features/shared/applications/account-settings"),
  { ssr: false, loading },
);

export interface ShellApp {
  id: string;
  label: string;
  Icon: ComponentType<{ className?: string }>;
  color: WindowColor;
  render: ReactNode;
  rect?: Partial<WindowRect>;
}

export const SHELL_APPS: ShellApp[] = [
  {
    id: "files",
    label: "Files",
    Icon: Logo,
    color: "amber",
    render: <FilesWindowBody />,
    rect: { width: 1100, height: 680 },
  },
  {
    id: "browser",
    label: "Browser",
    Icon: BrowserAppIcon,
    color: "blue",
    render: <BrowserApp />,
  },
  {
    id: "smart-search",
    label: "Smart Search",
    Icon: Sparkles,
    color: "teal",
    render: <SemanticSearch />,
    rect: { width: 900, height: 680 },
  },
  {
    id: "ai-chat",
    label: "Chat with AI",
    Icon: BotMessageSquare,
    color: "indigo",
    render: <AiChat />,
    rect: { width: 1100, height: 720 },
  },
  {
    id: "analytics",
    label: "Analytics",
    Icon: BarChart2,
    color: "violet",
    render: <Analytics />,
    rect: { width: 1100, height: 720 },
  },
  {
    id: "account-settings",
    label: "Account Settings",
    Icon: SettingsAppIcon,
    color: "blue",
    render: <AccountSettings />,
  },
];

export const SHELL_APP_IDS = new Set(SHELL_APPS.map((app) => app.id));
