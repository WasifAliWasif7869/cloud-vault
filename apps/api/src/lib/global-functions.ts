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

export const getOptimalInterval = (durationInSeconds: number): number => {
  if (durationInSeconds <= 30) return 0.5; // Smooth 0.5s for short clips/TikToks
  if (durationInSeconds <= 120) return 1; // 1s for short videos (2 mins)
  if (durationInSeconds <= 600) return 3; // 3s for medium videos (10 mins)
  if (durationInSeconds <= 1800) return 10; // 10s for long videos (30 mins)
  return 30; // 30s for movies/hours-long streams
};
