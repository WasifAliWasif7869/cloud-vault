import { randomUUID } from "node:crypto";
import { mkdir, readFile, readlink, rm, stat, writeFile } from "node:fs/promises";
import { basename, join } from "node:path";
import { type BrowserContext, type CDPSession, chromium, type FileChooser, type Page } from "playwright";
import { config } from "./config.ts";
import { Home } from "./home.ts";
import { safeUrl } from "./url-guard.ts";
import { XInput } from "./xinput.ts";

type PersistentContextOptions = NonNullable<Parameters<typeof chromium.launchPersistentContext>[1]>;

const SINGLETON_FILES = ["SingletonLock", "SingletonSocket", "SingletonCookie"];

// An unnavigated tab is reported to the client as having no URL at all, which
// is what makes it render its own new-tab screen rather than a blank page.
const BLANK_URL = "about:blank";
const NEW_TAB_TITLE = "New tab";
const NATIVE_NEW_TAB = "chrome://newtab/";
const MAX_PASTE_LENGTH = 100_000;

const DISABLE_PASSKEYS = `(() => {
  const credentials = navigator.credentials;
  if (credentials) {
    const unavailable = () =>
      Promise.reject(new DOMException("Passkeys are not available in this browser", "NotAllowedError"));
    const get = credentials.get.bind(credentials);
    const create = credentials.create.bind(credentials);
    credentials.get = (options) => (options && options.publicKey ? unavailable() : get(options));
    credentials.create = (options) => (options && options.publicKey ? unavailable() : create(options));
  }
  if (window.PublicKeyCredential) {
    PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable = () => Promise.resolve(false);
    PublicKeyCredential.isConditionalMediationAvailable = () => Promise.resolve(false);
  }
})();`;

// A container killed mid-flight leaves a SingletonLock symlink -> "<host>-<pid>" behind,
// and Chromium then refuses the profile. Drop it only when nothing owns it any more.
const clearStaleLocks = async (userDataDir: string) => {
  const target = await readlink(join(userDataDir, "SingletonLock")).catch(() => null);
  if (target === null) return;

  const pid = Number(target.split("-").pop());
  if (Number.isInteger(pid) && pid > 0) {
    try {
      process.kill(pid, 0);
      return;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ESRCH") return;
    }
  }

  await Promise.all(SINGLETON_FILES.map((name) => rm(join(userDataDir, name), { force: true })));
};

export interface TabInfo {
  id: string;
  title: string;
  url: string;
  active: boolean;
}

type MouseButton = "none" | "left" | "middle" | "right" | "back" | "forward";

export type InputMessage =
  | { type: "mousemove"; x: number; y: number }
  | { type: "mousedown" | "mouseup"; x: number; y: number; button?: MouseButton; clickCount?: number }
  | { type: "wheel"; x: number; y: number; deltaX: number; deltaY: number }
  | { type: "keydown" | "keyup"; key?: string }
  | { type: "paste"; text?: string }
  | { type: "navigate"; url: string }
  | { type: "back" | "forward" | "reload" }
  | { type: "newTab"; url?: string }
  | { type: "switchTab"; id: string }
  | { type: "closeTab"; id: string }
  | { type: "chooseFiles"; id: string; paths?: string[] }
  | { type: "cancelFileChooser"; id: string };

export interface DownloadInfo {
  name: string;
  path: string;
}

export interface RejectedDownloadInfo {
  name: string;
  size: number;
  available: number;
}

export interface FileChooserInfo {
  id: string;
  multiple: boolean;
  accept: string;
}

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

export class SessionBrowser {
  display: string;
  sink: string;
  label: string;
  profileDir: string;
  ephemeral: boolean;
  onTabsChanged: ((tabs: TabInfo[]) => void) | undefined;
  onCursorChanged: ((cursor: string) => void) | undefined;
  onFileChooser: ((chooser: FileChooserInfo) => void) | undefined;
  onDownload: ((download: DownloadInfo) => void) | undefined;
  onDownloadRejected: ((download: RejectedDownloadInfo) => void) | undefined;
  onClosed: (() => void) | undefined;
  onClipboard: ((text: string) => void) | undefined;
  clipboard: string;
  clipboardTimer: NodeJS.Timeout | null;
  heldKeys: Set<string>;

  context: BrowserContext | null;
  home: Home;
  choosers: Map<string, FileChooser>;
  tracking: Map<Page, Promise<Tab>>;
  ticks: number;
  primaryWindowId: number | null;
  xinput: XInput;
  tabs: Tab[];
  activeTabId: string | null;
  pointer: { x: number; y: number };
  viewport: { top: number; scale: number };
  cursor: string;
  cursorTimer: NodeJS.Timeout | null;
  saveTimer: NodeJS.Timeout | null;
  stopped: boolean;

  constructor({
    display,
    sink,
    label,
    profileDir,
    ephemeral,
    onTabsChanged,
    onCursorChanged,
    onFileChooser,
    onDownload,
    onDownloadRejected,
    onClosed,
    onClipboard,
  }: {
    display: string;
    sink: string;
    label: string;
    profileDir: string;
    ephemeral?: boolean;
    onTabsChanged?: (tabs: TabInfo[]) => void;
    onCursorChanged?: (cursor: string) => void;
    onFileChooser?: (chooser: FileChooserInfo) => void;
    onDownload?: (download: DownloadInfo) => void;
    onDownloadRejected?: (download: RejectedDownloadInfo) => void;
    onClosed?: () => void;
    onClipboard?: (text: string) => void;
  }) {
    this.display = display;
    this.sink = sink;
    this.label = label;
    this.profileDir = profileDir;
    this.ephemeral = ephemeral ?? false;
    this.onTabsChanged = onTabsChanged;
    this.onCursorChanged = onCursorChanged;
    this.onFileChooser = onFileChooser;
    this.onDownload = onDownload;
    this.onDownloadRejected = onDownloadRejected;
    this.onClosed = onClosed;
    this.onClipboard = onClipboard;
    this.clipboard = "";
    this.clipboardTimer = null;
    this.heldKeys = new Set();

    this.context = null;
    this.home = new Home(join(profileDir, "home"));
    this.choosers = new Map();
    this.tracking = new Map();
    this.ticks = 0;
    this.primaryWindowId = null;
    this.xinput = new XInput({ display, label });
    this.tabs = [];
    this.activeTabId = null;
    this.pointer = { x: 0, y: 0 };
    this.viewport = { top: 0, scale: 1 };
    this.cursor = "default";
    this.cursorTimer = null;
    this.saveTimer = null;
    this.stopped = false;
  }

  get userDataDir() {
    return join(this.profileDir, "chromium");
  }

  get stateFile() {
    return join(this.profileDir, "tabs.json");
  }

  async start() {
    await mkdir(this.userDataDir, { recursive: true });
    await clearStaleLocks(this.userDataDir);
    await this.home.ensure();

    this.context = await this.#launch();
    await this.context.addInitScript({ content: DISABLE_PASSKEYS });
    this.xinput.start();

    this.context.on("page", (page) => void this.#track(page));
    this.context.on("close", () => {
      if (!this.stopped) this.onClosed?.();
    });

    const restored = this.ephemeral ? [] : await this.#readTabs();
    const urls = restored.length > 0 ? restored : [this.#startUrl];
    const [initial] = this.context.pages();

    for (const [index, url] of urls.entries()) {
      await this.openTab(url, index === 0 ? initial : undefined);
    }

    this.cursorTimer = setInterval(() => {
      this.ticks++;
      if (config.browser.nativeUi && this.ticks % 4 === 0) this.#syncActiveTab().catch(() => {});
      this.#pollCursor().catch(() => {});
    }, 150);

    console.info("browser started", {
      session: this.label,
      display: this.display,
      profile: this.profileDir,
      restored: restored.length,
    });
  }

  async #launch() {
    const options: PersistentContextOptions = {
      headless: false,
      viewport: null,
      acceptDownloads: true,
      ignoreDefaultArgs: [
        "--enable-automation",
        "--disable-extensions",
        "--disable-component-extensions-with-background-pages",
        "--disable-background-networking",
      ],
      env: { ...process.env, DISPLAY: this.display, PULSE_SINK: this.sink },
      args: [
        `--window-size=${config.screen.width},${config.screen.height}`,
        "--window-position=0,0",
        "--no-sandbox",
        "--test-type",
        "--disable-dev-shm-usage",
        "--disable-infobars",
        "--hide-scrollbars",
        "--autoplay-policy=no-user-gesture-required",
        "--disable-blink-features=AutomationControlled",
        "--disable-session-crashed-bubble",
        "--hide-crash-restore-bubble",
        ...(this.ephemeral ? ["--force-dark-mode"] : []),
      ],
    };

    if (!config.browser.channel) return chromium.launchPersistentContext(this.userDataDir, options);

    try {
      return await chromium.launchPersistentContext(this.userDataDir, {
        ...options,
        channel: config.browser.channel,
      });
    } catch (error) {
      console.warn("channel unavailable, falling back to bundled chromium", {
        session: this.label,
        channel: config.browser.channel,
        error: error instanceof Error ? error.message : String(error),
      });
      return chromium.launchPersistentContext(this.userDataDir, options);
    }
  }

  async #readTabs(): Promise<string[]> {
    const raw = await readFile(this.stateFile, "utf8").catch(() => null);
    if (!raw) return [];

    let stored: unknown;
    try {
      stored = JSON.parse(raw);
    } catch {
      return [];
    }

    const urls = (stored as { urls?: unknown }).urls;
    if (!Array.isArray(urls)) return [];

    const checked = await Promise.all(urls.slice(0, config.profile.maxRestoredTabs).map((url) => safeUrl(url)));
    return checked.filter((url): url is string => url !== null);
  }

  async #writeTabs() {
    if (this.ephemeral) return;
    const urls = this.tabs
      .map((tab) => tab.url)
      .filter((url) => url.startsWith("http"))
      .slice(0, config.profile.maxRestoredTabs);

    await writeFile(this.stateFile, JSON.stringify({ urls })).catch((error: Error) => {
      console.error("failed to persist tabs", { session: this.label, error: error.message });
    });
  }

  #scheduleTabSave() {
    if (this.stopped || this.saveTimer) return;
    this.saveTimer = setTimeout(() => {
      this.saveTimer = null;
      void this.#writeTabs();
    }, 1000);
    this.saveTimer.unref?.();
  }

  get #startUrl() {
    return config.session.startUrl || (config.browser.nativeUi ? NATIVE_NEW_TAB : "");
  }

  get activeTab(): Tab | null {
    return this.tabs.find((tab) => tab.id === this.activeTabId) ?? this.tabs[0] ?? null;
  }

  async openTab(url: string | null | undefined, existing?: Page): Promise<Tab> {
    const context = this.context;
    if (!context) throw new Error("browser is not started");

    const page = existing ?? (await context.newPage());
    const tab = await this.#track(page);
    this.activeTabId = tab.id;

    if (url) await page.goto(url, { waitUntil: "commit" }).catch(() => {});
    this.publishTabs();
    return tab;
  }

  #track(page: Page): Promise<Tab> {
    const pending = this.tracking.get(page);
    if (pending) return pending;
    const tracked = this.#register(page);
    this.tracking.set(page, tracked);
    return tracked;
  }

  async #register(page: Page): Promise<Tab> {
    const context = this.context;
    if (!context) throw new Error("browser is not started");

    const cdp = await context.newCDPSession(page);
    const { windowId } = await cdp.send("Browser.getWindowForTarget");
    this.primaryWindowId ??= windowId;

    if (config.browser.nativeUi && windowId !== this.primaryWindowId && !(await page.opener())) {
      const url = page.url();
      this.tracking.delete(page);
      await cdp.detach().catch(() => {});
      await page.close().catch(() => {});
      return this.openTab(url && url !== BLANK_URL ? url : NATIVE_NEW_TAB);
    }

    await cdp.send("Browser.setWindowBounds", {
      windowId,
      bounds: config.browser.nativeUi
        ? { left: 0, top: 0, width: config.screen.width, height: config.screen.height, windowState: "normal" }
        : { windowState: "fullscreen" },
    });
    await this.#guardNavigation(cdp);

    const tab: Tab = {
      id: `tab-${this.tabs.length + 1}-${Date.now()}`,
      page,
      cdp,
      title: NEW_TAB_TITLE,
      url: page.url(),
    };
    this.tabs.push(tab);
    if (config.browser.nativeUi) this.activeTabId = tab.id;

    page.on("close", () => {
      this.tracking.delete(page);
      this.tabs = this.tabs.filter((entry) => entry.id !== tab.id);
      if (this.activeTabId === tab.id) this.activeTabId = this.tabs.at(-1)?.id ?? null;
      this.publishTabs();
    });
    page.on("framenavigated", (frame) => {
      if (frame !== page.mainFrame()) return;
      tab.url = frame.url();
      this.publishTabs();
    });
    page.on("filechooser", (chooser) => void this.#offerFileChooser(chooser));
    page.on("download", (download) => {
      const name = download.suggestedFilename();
      void download
        .path()
        .then(async (source) => {
          const { size } = await stat(source);
          const available = this.home.storageBytes;
          if (available !== null && size > available) {
            await download.delete();
            this.onDownloadRejected?.({ name, size, available });
            return;
          }
          const target = await this.home.uniquePath("Downloads", name);
          await download.saveAs(target);
          this.onDownload?.({ name: basename(target), path: this.home.toRelative(target) });
        })
        .catch((error: Error) => {
          console.warn("download failed", { session: this.label, error: error.message });
        });
    });
    page.on("load", async () => {
      const title = await page.title().catch(() => tab.title);
      tab.title = title || NEW_TAB_TITLE;
      this.publishTabs();
    });

    this.publishTabs();
    return tab;
  }

  async #guardNavigation(cdp: CDPSession) {
    cdp.on("Fetch.requestPaused", (event: { requestId: string; request: { url: string } }) => {
      void safeUrl(event.request.url).then((allowed) =>
        cdp
          .send(
            allowed ? "Fetch.continueRequest" : "Fetch.failRequest",
            allowed ? { requestId: event.requestId } : { requestId: event.requestId, errorReason: "BlockedByClient" },
          )
          .catch(() => {}),
      );
    });
    await cdp.send("Fetch.enable", { patterns: [{ resourceType: "Document", requestStage: "Request" }] });
  }

  async #syncActiveTab() {
    if (this.tabs.length < 2) return;
    const states = await Promise.all(
      this.tabs.map((tab) =>
        tab.page
          .evaluate(() => (globalThis as unknown as { document: { visibilityState: string } }).document.visibilityState)
          .catch(() => "hidden"),
      ),
    );
    if (this.activeTab && states[this.tabs.indexOf(this.activeTab)] === "visible") return;
    const visible = this.tabs[states.indexOf("visible")];
    if (!visible || visible.id === this.activeTabId) return;
    this.activeTabId = visible.id;
    this.publishTabs();
  }

  async closeTab(id: string) {
    const tab = this.tabs.find((entry) => entry.id === id);
    if (!tab) return;
    if (this.tabs.length === 1) await this.openTab(this.#startUrl);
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
    this.#scheduleTabSave();
    this.onTabsChanged?.(
      this.tabs.map((tab) => ({
        id: tab.id,
        title: tab.title,
        url: tab.url === BLANK_URL ? "" : tab.url,
        active: tab.id === this.activeTabId,
      })),
    );
  }

  async #pollCursor() {
    const tab = this.activeTab;
    if (!tab) return;

    const raw = await tab.page.evaluate(({ x, y }) => {
      const win = globalThis as unknown as {
        document: { elementFromPoint(x: number, y: number): object | null };
        getComputedStyle(el: object): { cursor: string };
        innerHeight: number;
        devicePixelRatio: number;
      };
      const el = win.document.elementFromPoint(x, y);
      return {
        cursor: el ? win.getComputedStyle(el).cursor : "default",
        innerHeight: win.innerHeight,
        devicePixelRatio: win.devicePixelRatio,
      };
    }, this.pointer);

    const scale = finite(raw.devicePixelRatio) && raw.devicePixelRatio > 0 ? raw.devicePixelRatio : 1;
    const top = finite(raw.innerHeight) ? Math.max(0, config.screen.height - raw.innerHeight * scale) : 0;
    this.viewport = { top, scale };

    const value = typeof raw.cursor === "string" ? (raw.cursor.split(",").pop()?.trim() ?? "default") : "default";
    const cursor = CURSORS.has(value) ? value : "default";
    if (cursor === this.cursor) return;

    this.cursor = cursor;
    this.onCursorChanged?.(cursor);
  }

  #toPage(x: number, y: number) {
    const { top, scale } = this.viewport;
    return { x: x / scale, y: (y - top) / scale };
  }

  #scheduleClipboardSync() {
    if (this.clipboardTimer) clearTimeout(this.clipboardTimer);
    this.clipboardTimer = setTimeout(() => {
      this.clipboardTimer = null;
      void this.#syncClipboard();
    }, 200);
  }

  async #syncClipboard() {
    const text = await this.xinput.readClipboard(MAX_PASTE_LENGTH);
    if (!text || text.length > MAX_PASTE_LENGTH || text === this.clipboard) return;
    this.clipboard = text;
    this.onClipboard?.(text);
  }

  async #offerFileChooser(chooser: FileChooser) {
    const id = randomUUID();
    this.choosers.set(id, chooser);
    const accept =
      (await chooser
        .element()
        .getAttribute("accept")
        .catch(() => null)) ?? "";
    this.onFileChooser?.({ id, multiple: chooser.isMultiple(), accept });
  }

  async #answerFileChooser(id: string, paths: string[]) {
    const chooser = this.choosers.get(id);
    if (!chooser) return;
    this.choosers.delete(id);

    const selected = chooser.isMultiple() ? paths : paths.slice(0, 1);
    const files = await this.home.resolveFiles(selected).catch((error: Error) => {
      console.warn("file chooser rejected", { session: this.label, error: error.message });
      return [];
    });
    await chooser.setFiles(files).catch((error: Error) => {
      console.warn("file chooser failed", { session: this.label, error: error.message });
    });
  }

  async handleInput(message: InputMessage) {
    const tab = this.activeTab;
    if (!tab) return;
    const { cdp, page } = tab;

    switch (message.type) {
      case "mousemove":
        if (!finite(message.x) || !finite(message.y)) return;
        this.pointer = this.#toPage(message.x, message.y);
        if (this.xinput.send({ type: "move", x: message.x, y: message.y })) return;
        return cdp.send("Input.dispatchMouseEvent", {
          type: "mouseMoved",
          button: "none",
          ...this.pointer,
        });

      case "mousedown":
      case "mouseup": {
        if (!finite(message.x) || !finite(message.y)) return;
        const button = message.button ?? "left";
        if (button !== "none" && this.xinput.send({ type: "move", x: message.x, y: message.y })) {
          this.xinput.send({ type: message.type === "mousedown" ? "down" : "up", button });
          if (message.type === "mouseup") this.#scheduleClipboardSync();
          return;
        }
        return cdp.send("Input.dispatchMouseEvent", {
          type: message.type === "mousedown" ? "mousePressed" : "mouseReleased",
          button: message.button ?? "left",
          clickCount: message.clickCount ?? 1,
          ...this.#toPage(message.x, message.y),
        });
      }

      case "wheel":
        if (!finite(message.x) || !finite(message.y) || !finite(message.deltaX) || !finite(message.deltaY)) return;
        return cdp.send("Input.dispatchMouseEvent", {
          type: "mouseWheel",
          button: "none",
          ...this.#toPage(message.x, message.y),
          deltaX: message.deltaX,
          deltaY: message.deltaY,
        });

      case "keydown":
      case "keyup": {
        const key = String(message.key ?? "");
        if (!key) return;
        if (message.type === "keydown") this.heldKeys.add(key);
        else this.heldKeys.delete(key);
        if (message.type === "keydown" && this.heldKeys.has("Control") && /^[cx]$/i.test(key)) {
          this.#scheduleClipboardSync();
        }
        if (config.browser.nativeUi && this.xinput.key(key, message.type === "keydown")) return;
        return message.type === "keydown"
          ? page.keyboard.down(key).catch(() => this.#rawKey(cdp, key, true))
          : page.keyboard.up(key).catch(() => this.#rawKey(cdp, key, false));
      }

      case "paste": {
        const text = typeof message.text === "string" ? message.text.slice(0, MAX_PASTE_LENGTH) : "";
        if (!text) return;
        this.clipboard = text;
        if (config.browser.nativeUi && (await this.xinput.paste(text))) return;
        return page.keyboard.insertText(text).catch(() => {});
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

      case "chooseFiles":
        return this.#answerFileChooser(message.id, Array.isArray(message.paths) ? message.paths : []);

      case "cancelFileChooser":
        return this.#answerFileChooser(message.id, []);

      default:
        return;
    }
  }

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
    this.stopped = true;
    if (this.clipboardTimer) clearTimeout(this.clipboardTimer);
    this.xinput.stop();
    if (this.cursorTimer) clearInterval(this.cursorTimer);
    if (this.saveTimer) clearTimeout(this.saveTimer);
    this.cursorTimer = null;
    this.saveTimer = null;

    await this.#writeTabs();
    await this.context?.close().catch(() => {});
    this.context = null;
    this.tabs = [];
    this.choosers.clear();
    console.info("browser stopped", { session: this.label });
  }
}
