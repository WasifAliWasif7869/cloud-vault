import type { CDPSession, Page } from "playwright";
import { chromium } from "playwright";
import { RBI_START_URL } from "../../config/constants.js";
import { config } from "../../config/index.js";
import type { RbiInputEvent } from "./input-events.js";

export interface RemoteBrowser {
  page: Page;
  cdp: CDPSession;
}

let remoteBrowser: RemoteBrowser | null = null;
let launching: Promise<RemoteBrowser> | null = null;

const connectRemoteBrowser = async () => {
  const browser = await chromium.connect(config.rbi.browserWsEndpoint);

  const context = await browser.newContext({ viewport: null });
  const page = await context.newPage();
  await page.goto(RBI_START_URL);

  const cdp = await context.newCDPSession(page);
  const { windowId } = await cdp.send("Browser.getWindowForTarget");
  await cdp.send("Browser.setWindowBounds", { windowId, bounds: { windowState: "fullscreen" } });

  browser.on("disconnected", () => {
    remoteBrowser = null;
    launching = null;
  });

  remoteBrowser = { page, cdp };
  return remoteBrowser;
};

export const getRemoteBrowser = async () => {
  if (remoteBrowser) return remoteBrowser;
  if (!launching) {
    launching = connectRemoteBrowser().catch((error) => {
      launching = null;
      throw error;
    });
  }
  return launching;
};

export const dispatchInputEvent = async ({ page, cdp }: RemoteBrowser, event: RbiInputEvent) => {
  switch (event.type) {
    case "mouseMove":
      return cdp.send("Input.dispatchMouseEvent", { type: "mouseMoved", button: "none", x: event.x, y: event.y });

    case "mouseClick":
      return cdp.send("Input.dispatchMouseEvent", {
        type: event.down ? "mousePressed" : "mouseReleased",
        button: event.button,
        clickCount: 1,
        x: event.x,
        y: event.y,
      });

    case "mouseWheel":
      return cdp.send("Input.dispatchMouseEvent", {
        type: "mouseWheel",
        button: "none",
        x: event.x,
        y: event.y,
        deltaX: event.deltaX,
        deltaY: event.deltaY,
      });

    case "keyEvent":
      return event.down ? page.keyboard.down(event.key) : page.keyboard.up(event.key);

    case "navigate":
      return cdp.send("Page.navigate", { url: event.url });
  }
};
