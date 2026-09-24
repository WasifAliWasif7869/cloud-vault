"use client";

import { SHELL_APPS } from "../lib/apps";
import DesktopIcon from "./desktop-icon";

export default function Desktop() {
  return (
    <nav
      aria-label="Desktop"
      className="absolute inset-y-0 left-0 flex flex-col flex-wrap content-start gap-2 p-4"
    >
      {SHELL_APPS.map((app) => (
        <DesktopIcon key={app.id} app={app} />
      ))}
    </nav>
  );
}
