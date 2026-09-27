import { once } from "node:events";
import type { Readable, Writable } from "node:stream";

export interface ZipLayoutEntry {
  path: string;
  size: number;
  crc32: number;
  modifiedAt: number;
  isDirectory: boolean;
}

export type ZipPart =
  | { kind: "bytes"; start: number; data: Buffer }
  | { kind: "file"; start: number; length: number; entryIndex: number };

export interface ZipLayout {
  parts: ZipPart[];
  totalSize: number;
}

const UINT32_MAX = 0xffffffff;
const UINT16_MAX = 0xffff;
const FLAG_UTF8 = 0x0800;
const VERSION_DEFAULT = 20;
const VERSION_ZIP64 = 45;
const DIRECTORY_ATTRIBUTE = 0x10;

const toDosDateTime = (epochSeconds: number) => {
  const date = new Date(epochSeconds * 1000);
  const year = Math.min(Math.max(date.getUTCFullYear(), 1980), 2107);
  return {
    time: (date.getUTCHours() << 11) | (date.getUTCMinutes() << 5) | Math.floor(date.getUTCSeconds() / 2),
    date: ((year - 1980) << 9) | ((date.getUTCMonth() + 1) << 5) | date.getUTCDate(),
  };
};

export const buildZipLayout = (entries: ZipLayoutEntry[]): ZipLayout => {
  const parts: ZipPart[] = [];
  let offset = 0;
  const pushBytes = (data: Buffer) => {
    parts.push({ kind: "bytes", start: offset, data });
    offset += data.length;
  };

  const records = entries.map((entry, entryIndex) => {
    const name = Buffer.from(entry.isDirectory ? `${entry.path}/` : entry.path, "utf8");
    const dos = toDosDateTime(entry.modifiedAt);
    const headerOffset = offset;
    const zip64 = entry.size >= UINT32_MAX || headerOffset >= UINT32_MAX;

    const extra = zip64 ? Buffer.alloc(20) : Buffer.alloc(0);
    if (zip64) {
      extra.writeUInt16LE(0x0001, 0);
      extra.writeUInt16LE(16, 2);
      extra.writeBigUInt64LE(BigInt(entry.size), 4);
      extra.writeBigUInt64LE(BigInt(entry.size), 12);
    }
    const header = Buffer.alloc(30);
    header.writeUInt32LE(0x04034b50, 0);
    header.writeUInt16LE(zip64 ? VERSION_ZIP64 : VERSION_DEFAULT, 4);
    header.writeUInt16LE(FLAG_UTF8, 6);
    header.writeUInt16LE(0, 8);
    header.writeUInt16LE(dos.time, 10);
    header.writeUInt16LE(dos.date, 12);
    header.writeUInt32LE(entry.crc32 >>> 0, 14);
    header.writeUInt32LE(zip64 ? UINT32_MAX : entry.size, 18);
    header.writeUInt32LE(zip64 ? UINT32_MAX : entry.size, 22);
    header.writeUInt16LE(name.length, 26);
    header.writeUInt16LE(extra.length, 28);
    pushBytes(Buffer.concat([header, name, extra]));

    if (!entry.isDirectory && entry.size > 0) {
      parts.push({ kind: "file", start: offset, length: entry.size, entryIndex });
      offset += entry.size;
    }
    return { entry, name, dos, headerOffset };
  });

  const centralStart = offset;
  const central = records.map(({ entry, name, dos, headerOffset }) => {
    const zip64 = entry.size >= UINT32_MAX || headerOffset >= UINT32_MAX;
    const extra = zip64 ? Buffer.alloc(28) : Buffer.alloc(0);
    if (zip64) {
      extra.writeUInt16LE(0x0001, 0);
      extra.writeUInt16LE(24, 2);
      extra.writeBigUInt64LE(BigInt(entry.size), 4);
      extra.writeBigUInt64LE(BigInt(entry.size), 12);
      extra.writeBigUInt64LE(BigInt(headerOffset), 20);
    }
    const record = Buffer.alloc(46);
    record.writeUInt32LE(0x02014b50, 0);
    record.writeUInt16LE(VERSION_ZIP64, 4);
    record.writeUInt16LE(zip64 ? VERSION_ZIP64 : VERSION_DEFAULT, 6);
    record.writeUInt16LE(FLAG_UTF8, 8);
    record.writeUInt16LE(0, 10);
    record.writeUInt16LE(dos.time, 12);
    record.writeUInt16LE(dos.date, 14);
    record.writeUInt32LE(entry.crc32 >>> 0, 16);
    record.writeUInt32LE(zip64 ? UINT32_MAX : entry.size, 20);
    record.writeUInt32LE(zip64 ? UINT32_MAX : entry.size, 24);
    record.writeUInt16LE(name.length, 28);
    record.writeUInt16LE(extra.length, 30);
    record.writeUInt32LE(entry.isDirectory ? DIRECTORY_ATTRIBUTE : 0, 38);
    record.writeUInt32LE(zip64 ? UINT32_MAX : headerOffset, 42);
    return Buffer.concat([record, name, extra]);
  });
  pushBytes(Buffer.concat(central));
  const centralSize = offset - centralStart;

  const needsZip64End =
    entries.length >= UINT16_MAX ||
    centralStart >= UINT32_MAX ||
    centralSize >= UINT32_MAX ||
    records.some(({ entry, headerOffset }) => entry.size >= UINT32_MAX || headerOffset >= UINT32_MAX);

  if (needsZip64End) {
    const zip64EndOffset = offset;
    const zip64End = Buffer.alloc(56);
    zip64End.writeUInt32LE(0x06064b50, 0);
    zip64End.writeBigUInt64LE(44n, 4);
    zip64End.writeUInt16LE(VERSION_ZIP64, 12);
    zip64End.writeUInt16LE(VERSION_ZIP64, 14);
    zip64End.writeBigUInt64LE(BigInt(entries.length), 24);
    zip64End.writeBigUInt64LE(BigInt(entries.length), 32);
    zip64End.writeBigUInt64LE(BigInt(centralSize), 40);
    zip64End.writeBigUInt64LE(BigInt(centralStart), 48);
    const locator = Buffer.alloc(20);
    locator.writeUInt32LE(0x07064b50, 0);
    locator.writeBigUInt64LE(BigInt(zip64EndOffset), 8);
    locator.writeUInt32LE(1, 16);
    pushBytes(Buffer.concat([zip64End, locator]));
  }

  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(Math.min(entries.length, UINT16_MAX), 8);
  end.writeUInt16LE(Math.min(entries.length, UINT16_MAX), 10);
  end.writeUInt32LE(Math.min(centralSize, UINT32_MAX), 12);
  end.writeUInt32LE(Math.min(centralStart, UINT32_MAX), 16);
  pushBytes(end);

  return { parts, totalSize: offset };
};

const partEnd = (part: ZipPart) => part.start + (part.kind === "bytes" ? part.data.length : part.length);

export const partsInRange = (layout: ZipLayout, start: number, end: number) =>
  layout.parts.filter((part) => part.start <= end && partEnd(part) > start);

export const writeZipRange = async ({
  layout,
  start,
  end,
  out,
  signal,
  openFileRange,
}: {
  layout: ZipLayout;
  start: number;
  end: number;
  out: Writable;
  signal: AbortSignal;
  openFileRange: (entryIndex: number, from: number, to: number) => Promise<Readable>;
}) => {
  const write = async (chunk: Buffer) => {
    if (signal.aborted) throw new Error("ZIP range aborted");
    if (!out.write(chunk)) await once(out, "drain", { signal });
  };

  for (const part of partsInRange(layout, start, end)) {
    const from = Math.max(start, part.start) - part.start;
    const to = Math.min(end, partEnd(part) - 1) - part.start;
    if (part.kind === "bytes") {
      await write(part.data.subarray(from, to + 1));
      continue;
    }

    const expected = to - from + 1;
    let received = 0;
    const source = await openFileRange(part.entryIndex, from, to);
    try {
      for await (const chunk of source) {
        const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk as Uint8Array);
        const slice = buffer.subarray(0, Math.max(0, expected - received));
        received += slice.length;
        if (slice.length) await write(slice);
        if (received >= expected) break;
      }
    } finally {
      source.destroy();
    }
    if (received !== expected) throw new Error(`File data ended early (${received}/${expected} bytes)`);
  }
};
