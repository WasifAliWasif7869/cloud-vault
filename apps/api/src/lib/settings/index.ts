import { type AppSettings, appSettingsSchema, DEFAULT_SETTINGS, toPublicSettings } from "@cloudvault/settings";
import SettingsModel, { APP_SETTINGS_ID } from "../../db/models/settings.model.js";
import { logger } from "../../lib/logger.js";
import { redisClient } from "../../redis/index.js";
import { socketEmitter } from "../../types/socket.js";
import { mergeDefaults } from "./merge-defaults.js";

const SETTINGS_CHANNEL = "settings:updated";

let current: { settings: AppSettings; version: number } = { settings: DEFAULT_SETTINGS, version: 0 };

export const getSettings = () => current.settings;
export const getSettingsVersion = () => current.version;
export const getPublicSettings = () => toPublicSettings(current.settings, current.version);

const parseStoredSettings = (data: unknown) => {
  const result = appSettingsSchema.safeParse(mergeDefaults(DEFAULT_SETTINGS, data));
  if (result.success) return result.data;
  logger.error({ issues: result.error.issues }, "Stored settings are invalid, using defaults");
  return DEFAULT_SETTINGS;
};

export const loadSettings = async () => {
  const doc = await SettingsModel.findById(APP_SETTINGS_ID).lean();
  current = doc
    ? { settings: parseStoredSettings(doc.data), version: doc.version }
    : { settings: DEFAULT_SETTINGS, version: 0 };
  return current;
};

export const startSettingsSync = async () => {
  await loadSettings();
  const subscriber = redisClient.duplicate();
  await subscriber.connect();
  await subscriber.subscribe(SETTINGS_CHANNEL, () => {
    loadSettings().catch((error) => logger.error({ err: error }, "Failed to reload settings"));
  });
  logger.info({ version: current.version }, "Settings loaded");
};

export const saveSettings = async (settings: AppSettings, updatedBy: string) => {
  const data = appSettingsSchema.parse(settings);
  const doc = await SettingsModel.findOneAndUpdate(
    { _id: APP_SETTINGS_ID },
    { $set: { data, updatedBy }, $inc: { version: 1 } },
    { upsert: true, returnDocument: "after" },
  ).lean();
  current = { settings: data, version: doc?.version ?? current.version + 1 };
  await redisClient.publish(SETTINGS_CHANNEL, String(current.version));
  socketEmitter.emit("settings-updated", { version: current.version });
  return current;
};
