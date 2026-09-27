import { once } from "node:events";
import type { Readable, Writable } from "node:stream";
import { crc32 } from "node:zlib";

export interface ZipEntry {
  path: string;
  size: number;
  modifiedAt: Date;
  isDirectory: boolean;
  open?: () => Promise<Readable>;
}

const UINT32_MAX = 0xffffffff;
const UINT16_MAX = 0xffff;
const FLAG_DATA_DESCRIPTOR = 0x0008;
const FLAG_UTF8 = 0x0800;
const VERSION_DEFAULT = 20;
const VERSION_ZIP64 = 45;
const DIRECTORY_ATTRIBUTE = 0x10;

const toDosDateTime = (date: Date) => {
  const year = Math.max(date.getFullYear(), 1980);
  return {
    time: (date.getHours() << 11) | (date.getMinutes() << 5) | Math.floor(date.getSeconds() / 2),
    date: ((year - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate(),
  };
};

interface WrittenEntry {
  name: Buffer;
  crc: number;
  size: number;
  offset: number;
  zip64: boolean;
  flags: number;
  dos: { time: number; date: number };
  isDirectory: boolean;
}

export const writeZip = async (entries: ZipEntry[], out: Writable, signal: AbortSignal) => {
  let offset = 0;
  const written: WrittenEntry[] = [];

  const write = async (chunk: Buffer) => {
    if (signal.aborted) throw new Error("ZIP stream aborted");
    offset += chunk.length;
    if (!out.write(chunk)) await once(out, "drain", { signal });
  };

  for (const entry of entries) {
    const name = Buffer.from(entry.isDirectory ? `${entry.path}/` : entry.path, "utf8");
    const dos = toDosDateTime(entry.modifiedAt);
    const headerOffset = offset;
    const zip64 = !entry.isDirectory && (entry.size >= UINT32_MAX || headerOffset >= UINT32_MAX);
    const flags = FLAG_UTF8 | (entry.isDirectory ? 0 : FLAG_DATA_DESCRIPTOR);

    const extra = zip64 ? Buffer.alloc(20) : Buffer.alloc(0);
    if (zip64) {
      extra.writeUInt16LE(0x0001, 0);
      extra.writeUInt16LE(16, 2);
    }
    const header = Buffer.alloc(30);
    header.writeUInt32LE(0x04034b50, 0);
    header.writeUInt16LE(zip64 ? VERSION_ZIP64 : VERSION_DEFAULT, 4);
    header.writeUInt16LE(flags, 6);
    header.writeUInt16LE(0, 8);
    header.writeUInt16LE(dos.time, 10);
    header.writeUInt16LE(dos.date, 12);
    header.writeUInt32LE(0, 14);
    header.writeUInt32LE(zip64 ? UINT32_MAX : 0, 18);
    header.writeUInt32LE(zip64 ? UINT32_MAX : 0, 22);
    header.writeUInt16LE(name.length, 26);
    header.writeUInt16LE(extra.length, 28);
    await write(Buffer.concat([header, name, extra]));

    let crc = 0;
    let size = 0;
    if (!entry.isDirectory && entry.open) {
      const source = await entry.open();
      try {
        for await (const chunk of source) {
          const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk as Uint8Array);
          crc = crc32(buffer, crc);
          size += buffer.length;
          await write(buffer);
        }
      } finally {
        source.destroy();
      }

      const descriptor = Buffer.alloc(zip64 ? 24 : 16);
      descriptor.writeUInt32LE(0x08074b50, 0);
      descriptor.writeUInt32LE(crc >>> 0, 4);
      if (zip64) {
        descriptor.writeBigUInt64LE(BigInt(size), 8);
        descriptor.writeBigUInt64LE(BigInt(size), 16);
      } else {
        descriptor.writeUInt32LE(size, 8);
        descriptor.writeUInt32LE(size, 12);
      }
      await write(descriptor);
    }

    written.push({
      name,
      crc: crc >>> 0,
      size,
      offset: headerOffset,
      zip64,
      flags,
      dos,
      isDirectory: entry.isDirectory,
    });
  }

  const centralStart = offset;
  for (const entry of written) {
    const needsZip64 = entry.zip64 || entry.size >= UINT32_MAX || entry.offset >= UINT32_MAX;
    const extra = needsZip64 ? Buffer.alloc(28) : Buffer.alloc(0);
    if (needsZip64) {
      extra.writeUInt16LE(0x0001, 0);
      extra.writeUInt16LE(24, 2);
      extra.writeBigUInt64LE(BigInt(entry.size), 4);
      extra.writeBigUInt64LE(BigInt(entry.size), 12);
      extra.writeBigUInt64LE(BigInt(entry.offset), 20);
    }
    const record = Buffer.alloc(46);
    record.writeUInt32LE(0x02014b50, 0);
    record.writeUInt16LE(VERSION_ZIP64, 4);
    record.writeUInt16LE(needsZip64 ? VERSION_ZIP64 : VERSION_DEFAULT, 6);
    record.writeUInt16LE(entry.flags, 8);
    record.writeUInt16LE(0, 10);
    record.writeUInt16LE(entry.dos.time, 12);
    record.writeUInt16LE(entry.dos.date, 14);
    record.writeUInt32LE(entry.crc, 16);
    record.writeUInt32LE(needsZip64 ? UINT32_MAX : entry.size, 20);
    record.writeUInt32LE(needsZip64 ? UINT32_MAX : entry.size, 24);
    record.writeUInt16LE(entry.name.length, 28);
    record.writeUInt16LE(extra.length, 30);
    record.writeUInt16LE(0, 32);
    record.writeUInt16LE(0, 34);
    record.writeUInt16LE(0, 36);
    record.writeUInt32LE(entry.isDirectory ? DIRECTORY_ATTRIBUTE : 0, 38);
    record.writeUInt32LE(needsZip64 ? UINT32_MAX : entry.offset, 42);
    await write(Buffer.concat([record, entry.name, extra]));
  }

  const centralSize = offset - centralStart;
  const needsZip64End =
    written.length >= UINT16_MAX ||
    centralStart >= UINT32_MAX ||
    centralSize >= UINT32_MAX ||
    written.some((entry) => entry.zip64);

  if (needsZip64End) {
    const zip64EndOffset = offset;
    const zip64End = Buffer.alloc(56);
    zip64End.writeUInt32LE(0x06064b50, 0);
    zip64End.writeBigUInt64LE(44n, 4);
    zip64End.writeUInt16LE(VERSION_ZIP64, 12);
    zip64End.writeUInt16LE(VERSION_ZIP64, 14);
    zip64End.writeUInt32LE(0, 16);
    zip64End.writeUInt32LE(0, 20);
    zip64End.writeBigUInt64LE(BigInt(written.length), 24);
    zip64End.writeBigUInt64LE(BigInt(written.length), 32);
    zip64End.writeBigUInt64LE(BigInt(centralSize), 40);
    zip64End.writeBigUInt64LE(BigInt(centralStart), 48);
    const locator = Buffer.alloc(20);
    locator.writeUInt32LE(0x07064b50, 0);
    locator.writeUInt32LE(0, 4);
    locator.writeBigUInt64LE(BigInt(zip64EndOffset), 8);
    locator.writeUInt32LE(1, 16);
    await write(Buffer.concat([zip64End, locator]));
  }

  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(0, 4);
  end.writeUInt16LE(0, 6);
  end.writeUInt16LE(Math.min(written.length, UINT16_MAX), 8);
  end.writeUInt16LE(Math.min(written.length, UINT16_MAX), 10);
  end.writeUInt32LE(Math.min(centralSize, UINT32_MAX), 12);
  end.writeUInt32LE(Math.min(centralStart, UINT32_MAX), 16);
  end.writeUInt16LE(0, 20);
  await write(end);
};
