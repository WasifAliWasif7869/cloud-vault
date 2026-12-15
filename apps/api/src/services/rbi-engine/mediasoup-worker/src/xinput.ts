import { type ChildProcessWithoutNullStreams, spawn } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";
import { fileURLToPath } from "node:url";

const SCRIPT = fileURLToPath(new URL("./xinput.py", import.meta.url));

export type XButton = "left" | "middle" | "right" | "back" | "forward";

export type XInputMessage =
  | { type: "move"; x: number; y: number }
  | { type: "down" | "up"; button: XButton }
  | { type: "key"; keysym: number; down: boolean };

const NAMED_KEYSYMS: Record<string, number> = {
  Backspace: 0xff08,
  Tab: 0xff09,
  Enter: 0xff0d,
  Escape: 0xff1b,
  Delete: 0xffff,
  Home: 0xff50,
  ArrowLeft: 0xff51,
  ArrowUp: 0xff52,
  ArrowRight: 0xff53,
  ArrowDown: 0xff54,
  PageUp: 0xff55,
  PageDown: 0xff56,
  End: 0xff57,
  Insert: 0xff63,
  ContextMenu: 0xff67,
  Shift: 0xffe1,
  Control: 0xffe3,
  CapsLock: 0xffe5,
  Alt: 0xffe9,
  Meta: 0xffeb,
  ...Object.fromEntries(Array.from({ length: 12 }, (_, index) => [`F${index + 1}`, 0xffbe + index])),
};

const CONTROL = 0xffe3;
const LOWER_V = 0x76;

export const keysymFor = (key: string) => {
  const named = NAMED_KEYSYMS[key];
  if (named) return named;
  const code = key.length === 1 ? key.charCodeAt(0) : Number.NaN;
  return code >= 0x20 && code <= 0xff ? code : null;
};

export class XInput {
  display: string;
  label: string;
  child: ChildProcessWithoutNullStreams | null;
  ready: boolean;

  constructor({ display, label }: { display: string; label: string }) {
    this.display = display;
    this.label = label;
    this.child = null;
    this.ready = false;
  }

  start() {
    const child = spawn("python3", ["-u", SCRIPT], {
      env: { ...process.env, DISPLAY: this.display },
    });
    this.child = child;

    child.stdout.on("data", (chunk: Buffer) => {
      if (String(chunk).includes("ready")) this.ready = true;
    });
    child.stderr.on("data", (chunk: Buffer) => {
      const message = String(chunk).trim();
      if (message) console.warn("xinput", { session: this.label, message });
    });
    child.stdin.on("error", () => {});
    child.on("error", (error) => {
      console.error("xinput failed to start", { session: this.label, error: error.message });
    });
    child.on("exit", (code) => {
      if (this.child !== child) return;
      this.child = null;
      this.ready = false;
      console.error("xinput exited, falling back to CDP input", { session: this.label, code });
    });
  }

  send(message: XInputMessage) {
    if (!this.ready || !this.child) return false;
    this.child.stdin.write(`${JSON.stringify(message)}\n`);
    return true;
  }

  key(key: string, down: boolean) {
    const keysym = keysymFor(key);
    if (keysym === null) return false;
    return this.send({ type: "key", keysym, down });
  }

  readClipboard(maxLength: number) {
    return new Promise<string | null>((resolve) => {
      const xclip = spawn("xclip", ["-o", "-selection", "clipboard"], {
        env: { ...process.env, DISPLAY: this.display },
        timeout: 1000,
      });
      let text = "";
      xclip.stdout.on("data", (chunk: Buffer) => {
        text += String(chunk);
        if (text.length > maxLength) xclip.kill();
      });
      xclip.on("error", () => resolve(null));
      xclip.on("close", (code) => resolve(code === 0 ? text : null));
    });
  }

  async writeClipboard(text: string) {
    const written = await new Promise<boolean>((resolve) => {
      const xclip = spawn("xclip", ["-selection", "clipboard"], { env: { ...process.env, DISPLAY: this.display } });
      xclip.on("error", () => resolve(false));
      xclip.on("exit", (code) => resolve(code === 0));
      xclip.stdin.on("error", () => {});
      xclip.stdin.end(text);
    });
    if (!written) return false;

    for (let attempt = 0; attempt < 10; attempt++) {
      if ((await this.readClipboard(text.length + 1)) === text) return true;
      await delay(20);
    }
    return false;
  }

  async paste(text: string) {
    if (!this.ready) return false;
    if (!(await this.writeClipboard(text))) return false;

    for (const [keysym, down] of [
      [CONTROL, true],
      [LOWER_V, true],
      [LOWER_V, false],
      [CONTROL, false],
    ] as const) {
      this.send({ type: "key", keysym, down });
    }
    return true;
  }

  stop() {
    const child = this.child;
    this.child = null;
    this.ready = false;
    child?.stdin.end();
    child?.kill("SIGTERM");
  }
}
