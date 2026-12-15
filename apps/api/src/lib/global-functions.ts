import crypto from "node:crypto";
import { DRIVE_FOLDER_MIME_TYPE } from "../config/constants.js";

export const tryFn = async <T>(callback: () => Promise<T>): Promise<[Error, null] | [null, Awaited<T>]> => {
  try {
    const result = await callback();
    return [null, result];
  } catch (err) {
    if (err instanceof Error) return [err, null];
    return [err as Error, null];
  }
};

export const generateUUID = () => crypto.randomUUID();

export const isGoogleDriveFolder = (mimeType: string) => {
  if (mimeType === DRIVE_FOLDER_MIME_TYPE) return true;
  return false;
};

export const formatBytes = (bytes: number, decimals = 1) => {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const kilobyte = 1024;
  const units = ["B", "KB", "MB", "GB", "TB"];
  const unitIndex = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(kilobyte)));
  return `${(bytes / kilobyte ** unitIndex).toFixed(decimals)} ${units[unitIndex]}`;
};
