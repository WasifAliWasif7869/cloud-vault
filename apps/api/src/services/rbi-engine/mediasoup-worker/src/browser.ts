import { type Browser, type BrowserContext, type CDPSession, chromium, type Page } from "playwright";
import { config } from "./config.ts";
import { safeUrl } from "./url-guard.ts";

export interface TabInfo {
  id: string;
  title: string;
  url: string;
  active: boolean;
}

type MouseButton = "none" | "left" | "middle" | "right" | "back" | "forward";

/**
 * What the client is allowed to ask for over the input socket. The payload
 * arrives as untrusted JSON and is asserted to this shape once, at the socket;
 * `handleInput` ignores any `type` it does not recognise.
 */
export type InputMessage =
  | { type: "mousemove"; x: number; y: number }
  | { type: "mousedown" | "mouseup"; x: number; y: number; button?: MouseButton; clickCount?: number }
  | { type: "wheel"; x: number; y: number; deltaX: number; deltaY: number }
  | { type: "keydown" | "keyup"; key?: string }
  | { type: "navigate"; url: string }
  | { type: "back" | "forward" | "reload" }
  | { type: "newTab"; url?: string }
  | { type: "switchTab"; id: string }
  | { type: "closeTab"; id: string };

interface Tab {
  id: string;
  page: Page;
  cdp: CDPSession;
  title: string;
  url: string;
}

const CURSORS = new Set([
  "auto",
  "default",
  "none",
  "context-menu",
  "help",
  "pointer",
  "progress",
  "wait",
  "cell",
  "crosshair",
  "text",
  "vertical-text",
  "alias",
  "copy",
  "move",
  "no-drop",
  "not-allowed",
  "grab",
  "grabbing",
  "all-scroll",
  "col-resize",
  "row-resize",
  "n-resize",
  "e-resize",
  "s-resize",
  "w-resize",
  "ne-resize",
  "nw-resize",
  "se-resize",
  "sw-resize",
  "ew-resize",
  "ns-resize",
  "nesw-resize",
  "nwse-resize",
  "zoom-in",
  "zoom-out",
]);

const printableText = (key: string) => {
  if (key === "Enter") return "\r";
  if (key === "Tab") return "\t";
  return key.length === 1 ? key : undefined;
};

const finite = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value);

/**
 * One Chromium per session, on its own X display, with its own profile directory
 * and audio sink. Nothing — cookies, storage, windows, sound — is shared between
 * sessions.
 */
export class SessionBrowser {
  display: string;
  sink: string;
  label: string;
  onTabsChanged: ((tabs: TabInfo[]) => void) | undefined;
  onCursorChanged: ((cursor: string) => void) | undefined;

  browser: Browser | null;
  context: BrowserContext | null;
  tabs: Tab[];
  activeTabId: string | null;
  pointer: { x: number; y: number };
  cursor: string;
  cursorTimer: NodeJS.Timeout | null;

  constructor({
    display,
    sink,
    label,
    onTabsChanged,
    onCursorChanged,
  }: {
    display: string;
    sink: string;
    label: string;
    onTabsChanged?: (tabs: TabInfo[]) => void;
    onCursorChanged?: (cursor: string) => void;
  }) {
    this.display = display;
    this.sink = sink;
    this.label = label;
    this.onTabsChanged = onTabsChanged;
    this.onCursorChanged = onCursorChanged;

    this.browser = null;
    this.context = null;
    this.tabs = [];
    this.activeTabId = null;
    this.pointer = { x: 0, y: 0 };
    this.cursor = "default";
    this.cursorTimer = null;
  }

  async start() {
    this.browser = await chromium.launch({
      headless: false,
      env: { ...process.env, DISPLAY: this.display, PULSE_SINK: this.sink },
      args: [
        `--window-size=${config.screen.width},${config.screen.height}`,
        "--window-position=0,0",
        "--no-sandbox",
        "--disable-dev-shm-usage",
        "--disable-infobars",
        "--hide-scrollbars",
        "--autoplay-policy=no-user-gesture-required",
      ],
    });

    // viewport: null keeps Playwright from emulating a size on top of the real
    // window, so CDP input coordinates match captured pixels one to one.
    this.context = await this.browser.newContext({ viewport: null });
    await this.openTab(config.session.startUrl);

    this.cursorTimer = setInterval(() => {
      this.#pollCursor().catch(() => {});
    }, 150);

    console.info("browser started", { session: this.label, display: this.display });
  }

  get activeTab(): Tab | null {
    return this.tabs.find((tab) => tab.id === this.activeTabId) ?? this.tabs[0] ?? null;
  }

  async openTab(url: string | null | undefined) {
    const context = this.context;
    if (!context) throw new Error("browser is not started");

    const page = await context.newPage();
    const cdp = await context.newCDPSession(page);

    // Fullscreen removes the toolbar, so the page fills the captured screen and
    // pointer coordinates need no offset correction.
    const { windowId } = await cdp.send("Browser.getWindowForTarget");
    await cdp.send("Browser.setWindowBounds", { windowId, bounds: { windowState: "fullscreen" } });

    const tab: Tab = { id: `tab-${this.tabs.length + 1}-${Date.now()}`, page, cdp, title: "New tab", url: "" };
    this.tabs.push(tab);
    this.activeTabId = tab.id;

    page.on("close", () => {
      this.tabs = this.tabs.filter((entry) => entry.id !== tab.id);
      if (this.activeTabId === tab.id) this.activeTabId = this.tabs.at(-1)?.id ?? null;
      this.publishTabs();
    });
    page.on("framenavigated", (frame) => {
      if (frame !== page.mainFrame()) return;
      tab.url = frame.url();
      this.publishTabs();
    });
    page.on("load", async () => {
      tab.title = await page.title().catch(() => tab.title);
      this.publishTabs();
    });

    if (url) await page.goto(url).catch(() => {});
    this.publishTabs();
    return tab;
  }

  async closeTab(id: string) {
    const tab = this.tabs.find((entry) => entry.id === id);
    if (!tab) return;
    // Keeping at least one tab avoids a blank screen with nothing to capture.
    if (this.tabs.length === 1) await this.openTab(config.session.startUrl);
    await tab.page.close().catch(() => {});
  }

  async switchTab(id: string) {
    const tab = this.tabs.find((entry) => entry.id === id);
    if (!tab) return;
    this.activeTabId = id;
    await tab.page.bringToFront().catch(() => {});
    this.publishTabs();
  }

  publishTabs() {
    this.onTabsChanged?.(
      this.tabs.map((tab) => ({
        id: tab.id,
        title: tab.title,
        url: tab.url,
        active: tab.id === this.activeTabId,
      })),
    );
  }

  /**
   * The page's own cursor style, sampled where the pointer is. The client paints
   * it locally, so the shape follows links and text without a round trip.
   */
  async #pollCursor() {
    const tab = this.activeTab;
    if (!tab) return;

    // The pointer comes from client input, so the coordinates are passed as
    // arguments and never interpolated into the source string: they are data
    // for the page, never code. handleInput has already rejected non-finite
    // values, so this is defence in depth.
    const raw = await tab.page.evaluate(({ x, y }): string => {
      // This callback is serialised and run in the page, where the DOM exists;
      // the worker's tsconfig has no `dom` lib, so the globals are typed here.
      const win = globalThis as unknown as {
        document: { elementFromPoint(x: number, y: number): object | null };
        getComputedStyle(el: object): { cursor: string };
      };
      const el = win.document.elementFromPoint(x, y);
      return el ? win.getComputedStyle(el).cursor : "default";
    }, this.pointer);

    const value = typeof raw === "string" ? (raw.split(",").pop()?.trim() ?? "default") : "default";
    const cursor = CURSORS.has(value) ? value : "default";
    if (cursor === this.cursor) return;

    this.cursor = cursor;
    this.onCursorChanged?.(cursor);
  }

  async handleInput(message: InputMessage) {
    const tab = this.activeTab;
    if (!tab) return;
    const { cdp, page } = tab;

    switch (message.type) {
      case "mousemove":
        if (!finite(message.x) || !finite(message.y)) return;
        this.pointer = { x: message.x, y: message.y };
        return cdp.send("Input.dispatchMouseEvent", {
          type: "mouseMoved",
          button: "none",
          x: message.x,
          y: message.y,
        });

      case "mousedown":
      case "mouseup":
        if (!finite(message.x) || !finite(message.y)) return;
        return cdp.send("Input.dispatchMouseEvent", {
          type: message.type === "mousedown" ? "mousePressed" : "mouseReleased",
          button: message.button ?? "left",
          clickCount: message.clickCount ?? 1,
          x: message.x,
          y: message.y,
        });

      case "wheel":
        if (!finite(message.x) || !finite(message.y) || !finite(message.deltaX) || !finite(message.deltaY)) return;
        return cdp.send("Input.dispatchMouseEvent", {
          type: "mouseWheel",
          button: "none",
          x: message.x,
          y: message.y,
          deltaX: message.deltaX,
          deltaY: message.deltaY,
        });

      case "keydown":
      case "keyup": {
        const key = String(message.key ?? "");
        if (!key) return;
        return message.type === "keydown"
          ? page.keyboard.down(key).catch(() => this.#rawKey(cdp, key, true))
          : page.keyboard.up(key).catch(() => this.#rawKey(cdp, key, false));
      }

      case "navigate": {
        const url = await safeUrl(message.url);
        if (!url) return;
        return cdp.send("Page.navigate", { url });
      }

      case "back":
        return page.goBack().catch(() => {});

      case "forward":
        return page.goForward().catch(() => {});

      case "reload":
        return page.reload().catch(() => {});

      case "newTab":
        return this.openTab(message.url ? await safeUrl(message.url) : config.session.startUrl);

      case "switchTab":
        return this.switchTab(message.id);

      case "closeTab":
        return this.closeTab(message.id);

      default:
        return;
    }
  }

  /** Playwright rejects key names it does not know; fall back to raw CDP. */
  #rawKey(cdp: CDPSession, key: string, down: boolean) {
    const text = printableText(key);
    return cdp
      .send("Input.dispatchKeyEvent", {
        type: down ? (text ? "keyDown" : "rawKeyDown") : "keyUp",
        key,
        text: down ? text : undefined,
      })
      .catch(() => {});
  }

  async stop() {
    if (this.cursorTimer) clearInterval(this.cursorTimer);
    this.cursorTimer = null;
    await this.browser?.close().catch(() => {});
    this.browser = null;
    this.context = null;
    this.tabs = [];
    console.info("browser stopped", { session: this.label });
  }
}
