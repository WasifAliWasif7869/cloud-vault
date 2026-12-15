import { createWriteStream } from "node:fs";
import { mkdir, readdir, rm, stat } from "node:fs/promises";
import { basename, extname, join, relative, resolve, sep } from "node:path";
import type { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { AppError } from "./app-error.ts";

export const HOME_FOLDERS = ["Downloads", "CloudVault"] as const;

export interface HomeEntry {
  name: string;
  path: string;
  kind: "file" | "folder";
  size: number;
  modifiedAt: string;
}

export const safeFileName = (name: string) => {
  const cleaned = [...basename(name)]
    .map((char) => (char.charCodeAt(0) < 32 || '<>:"/\\|?*'.includes(char) ? "_" : char))
    .join("")
    .trim();
  return cleaned && cleaned !== "." && cleaned !== ".." ? cleaned.slice(0, 200) : "file";
};

export class Home {
  root: string;
  storageBytes: number | null;

  constructor(root: string) {
    this.root = resolve(root);
    this.storageBytes = null;
  }

  async ensure() {
    await Promise.all(HOME_FOLDERS.map((folder) => mkdir(join(this.root, folder), { recursive: true })));
  }

  resolve(path: string) {
    const absolute = resolve(this.root, `.${sep}${path}`);
    if (absolute !== this.root && !absolute.startsWith(`${this.root}${sep}`)) {
      throw new AppError(400, "Path is outside the home folder");
    }
    return absolute;
  }

  toRelative(absolute: string) {
    return relative(this.root, absolute).split(sep).join("/");
  }

  async list(path: string): Promise<HomeEntry[]> {
    const folder = this.resolve(path);
    const dirents = await readdir(folder, { withFileTypes: true }).catch(() => {
      throw new AppError(404, "Folder not found");
    });

    const entries = await Promise.all(
      dirents
        .filter((dirent) => !dirent.name.startsWith(".") && (dirent.isFile() || dirent.isDirectory()))
        .map(async (dirent): Promise<HomeEntry | null> => {
          const absolute = join(folder, dirent.name);
          const info = await stat(absolute).catch(() => null);
          if (!info) return null;
          return {
            name: dirent.name,
            path: this.toRelative(absolute),
            kind: info.isDirectory() ? "folder" : "file",
            size: info.isDirectory() ? 0 : info.size,
            modifiedAt: info.mtime.toISOString(),
          };
        }),
    );

    return entries
      .filter((entry): entry is HomeEntry => entry !== null)
      .sort((a, b) => (a.kind === b.kind ? a.name.localeCompare(b.name) : a.kind === "folder" ? -1 : 1));
  }

  async resolveFiles(paths: string[]) {
    return Promise.all(
      paths.map(async (path) => {
        const absolute = this.resolve(path);
        const info = await stat(absolute).catch(() => null);
        if (!info?.isFile()) throw new AppError(404, `File not found: ${path}`);
        return absolute;
      }),
    );
  }

  async uniquePath(folder: string, name: string) {
    const directory = join(this.root, folder);
    await mkdir(directory, { recursive: true });
    const safe = safeFileName(name);
    const extension = extname(safe);
    const stem = safe.slice(0, safe.length - extension.length);

    for (let attempt = 0; ; attempt++) {
      const candidate = join(directory, attempt === 0 ? safe : `${stem} (${attempt})${extension}`);
      if (!(await stat(candidate).catch(() => null))) return candidate;
    }
  }

  async write(folder: string, name: string, source: Readable, maxBytes: number) {
    const target = await this.uniquePath(folder, name);
    let written = 0;
    source.on("data", (chunk: Buffer) => {
      written += chunk.length;
      if (written > maxBytes) source.destroy(new AppError(413, "File is too large"));
    });

    try {
      await pipeline(source, createWriteStream(target, { flags: "wx" }));
    } catch (error) {
      await rm(target, { force: true });
      throw error;
    }
    return this.toRelative(target);
  }
}
