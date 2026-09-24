import { type ChildProcessWithoutNullStreams, spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const SCRIPT = fileURLToPath(new URL("./xinput.py", import.meta.url));

export type XButton = "left" | "middle" | "right" | "back" | "forward";

export type XInputMessage = { type: "move"; x: number; y: number } | { type: "down" | "up"; button: XButton };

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

  stop() {
    const child = this.child;
    this.child = null;
    this.ready = false;
    child?.stdin.end();
    child?.kill("SIGTERM");
  }
}
