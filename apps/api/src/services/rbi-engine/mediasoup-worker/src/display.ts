import { type ChildProcessWithoutNullStreams, spawn } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";

const run = (command: string, args: string[]) =>
  new Promise<string>((resolve, reject) => {
    const child = spawn(command, args);
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk: Buffer) => (stdout += String(chunk)));
    child.stderr.on("data", (chunk: Buffer) => (stderr += String(chunk)));
    child.on("error", reject);
    child.on("close", (code) =>
      code === 0 ? resolve(stdout.trim()) : reject(new Error(`${command} exited ${code}: ${stderr}`)),
    );
  });

const waitFor = async (
  check: () => Promise<boolean>,
  { attempts = 50, intervalMs = 100 }: { attempts?: number; intervalMs?: number } = {},
) => {
  for (let i = 0; i < attempts; i++) {
    if (await check()) return true;
    await delay(intervalMs);
  }
  return false;
};

/**
 * One X display and one PulseAudio sink per session: this is what keeps two
 * users' screens and audio from ever touching each other.
 */
export class Display {
  name: string;
  width: number;
  height: number;
  sink: string;
  xvfb: ChildProcessWithoutNullStreams | null;
  sinkModuleId: string | null;

  constructor({ number, width, height, index }: { number: number; width: number; height: number; index: number }) {
    this.name = `:${number}`;
    this.width = width;
    this.height = height;
    this.sink = `rbi_${index}`;
    this.xvfb = null;
    this.sinkModuleId = null;
  }

  async start() {
    const xvfb = spawn("Xvfb", [
      this.name,
      "-screen",
      "0",
      `${this.width}x${this.height}x24`,
      "-nolisten",
      "tcp",
      "-noreset",
    ]);
    this.xvfb = xvfb;
    xvfb.stderr.on("data", (chunk: Buffer) =>
      console.warn("xvfb", { display: this.name, message: String(chunk).trim() }),
    );

    const ready = await waitFor(() =>
      run("xdpyinfo", ["-display", this.name]).then(
        () => true,
        () => false,
      ),
    );
    if (!ready) throw new Error(`Xvfb ${this.name} did not come up`);

    this.sinkModuleId = await run("pactl", [
      "load-module",
      "module-null-sink",
      `sink_name=${this.sink}`,
      `sink_properties=device.description=${this.sink}`,
    ]);

    console.info("display started", { display: this.name, sink: this.sink });
  }

  async stop() {
    if (this.sinkModuleId) {
      await run("pactl", ["unload-module", this.sinkModuleId]).catch(() => {});
      this.sinkModuleId = null;
    }
    if (this.xvfb) {
      this.xvfb.kill("SIGTERM");
      this.xvfb = null;
    }
    console.info("display stopped", { display: this.name });
  }
}
