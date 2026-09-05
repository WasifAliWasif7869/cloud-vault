import type { CDPSession } from "playwright";
import { chromium } from "playwright";
import { RBI_START_URL, RBI_VIEWPORT } from "../../config/constants.js";
import type { RbiInputEvent } from "./input-events.js";

let cdpSession: CDPSession | null = null;
let launching: Promise<CDPSession> | null = null;

const launch = async () => {
  const browser = await chromium.launch({
    headless: false,
    args: ["--start-fullscreen", "--disable-infobars", "--hide-scrollbars"],
  });

  const context = await browser.newContext({ viewport: RBI_VIEWPORT });
  const page = await context.newPage();
  await page.goto(RBI_START_URL);

  const session = await context.newCDPSession(page);
  browser.on("disconnected", () => {
    cdpSession = null;
    launching = null;
  });

  cdpSession = session;
  return session;
};

export const getBrowserCdpSession = async () => {
  if (cdpSession) return cdpSession;
  if (!launching) {
    launching = launch().catch((error) => {
      launching = null;
      throw error;
    });
  }
  return launching;
};

const keyEventText = (key: string) => {
  if (key === "Enter") return "\r";
  if (key === "Tab") return "\t";
  return key.length === 1 ? key : undefined;
};

export const dispatchInputEvent = async (session: CDPSession, event: RbiInputEvent) => {
  switch (event.type) {
    case "mouseMove":
      return session.send("Input.dispatchMouseEvent", { type: "mouseMoved", button: "none", x: event.x, y: event.y });

    case "mouseClick":
      return session.send("Input.dispatchMouseEvent", {
        type: event.down ? "mousePressed" : "mouseReleased",
        button: event.button,
        clickCount: 1,
        x: event.x,
        y: event.y,
      });

    case "mouseWheel":
      return session.send("Input.dispatchMouseEvent", {
        type: "mouseWheel",
        button: "none",
        x: event.x,
        y: event.y,
        deltaX: event.deltaX,
        deltaY: event.deltaY,
      });

    case "keyEvent": {
      const text = keyEventText(event.key);
      return session.send("Input.dispatchKeyEvent", {
        type: event.down ? (text ? "keyDown" : "rawKeyDown") : "keyUp",
        key: event.key,
        text: event.down ? text : undefined,
        windowsVirtualKeyCode: event.keyCode,
        nativeVirtualKeyCode: event.keyCode,
      });
    }

    case "navigate":
      return session.send("Page.navigate", { url: event.url });
  }
};
