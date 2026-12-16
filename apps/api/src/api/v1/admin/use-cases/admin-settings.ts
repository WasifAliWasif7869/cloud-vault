import {
  type AppSettings,
  appSettingsSchema,
  DEFAULT_SETTINGS,
  formatAmount,
  MIN_PAID_PRICE,
  PAID_PLAN_IDS,
  type PlanSettings,
  type SettingsSection,
  toMinorUnits,
} from "@cloudvault/settings";
import { config } from "../../../../config/index.js";
import {
  NOTIFICATION_CATEGORIES,
  NOTIFICATION_EVENTS,
  type NotificationEvent,
} from "../../../../config/notifications.js";
import SettingsModel, { APP_SETTINGS_ID } from "../../../../db/models/settings.model.js";
import { AppError } from "../../../../lib/app-error.js";
import { getSettings, getSettingsVersion, saveSettings } from "../../../../lib/settings/index.js";
import { stripe } from "../../../../lib/stripe/stripe.shared.js";

type Change = { path: string; from: unknown; to: unknown };

const diff = (before: unknown, after: unknown, path = ""): Change[] => {
  if (JSON.stringify(before) === JSON.stringify(after)) return [];
  const isObject = (value: unknown) => typeof value === "object" && value !== null && !Array.isArray(value);
  if (isObject(before) && isObject(after)) {
    const keys = new Set([...Object.keys(before as object), ...Object.keys(after as object)]);
    return [...keys].flatMap((key) =>
      diff(
        (before as Record<string, unknown>)[key],
        (after as Record<string, unknown>)[key],
        path ? `${path}.${key}` : key,
      ),
    );
  }
  return [{ path, from: before ?? null, to: after ?? null }];
};

const createReplacementPrice = async (plan: PlanSettings, nextPrice: number) => {
  if (!plan.stripePriceId) throw AppError.badRequest(`${plan.name} has no Stripe price to update`);
  const current = await stripe.prices.retrieve(plan.stripePriceId);
  const product = typeof current.product === "string" ? current.product : current.product.id;
  const created = await stripe.prices.create({
    product,
    currency: current.currency,
    unit_amount: toMinorUnits(nextPrice),
    recurring: { interval: "month" },
    nickname: `${plan.name} (${new Date().toISOString().slice(0, 10)})`,
  });
  return created.id;
};

const preparePlans = async (current: AppSettings["plans"], next: AppSettings["plans"]) => {
  const free = next.free;
  if (free.price !== 0) throw AppError.badRequest("The Free plan must be free");
  if (!free.enabled) throw AppError.badRequest("The Free plan can't be turned off. New accounts start on it.");

  const plans: AppSettings["plans"] = {
    ...next,
    free: { ...free, billingPeriod: "forever", stripePriceId: null, previousStripePriceIds: [] },
  };

  for (const id of PAID_PLAN_IDS) {
    const before = current[id];
    const after = next[id];
    if (after.price < MIN_PAID_PRICE) {
      throw AppError.badRequest(`${after.name} must cost at least ${formatAmount(MIN_PAID_PRICE)}`);
    }

    let stripePriceId = before.stripePriceId;
    let previousStripePriceIds = before.previousStripePriceIds;
    if (after.price !== before.price) {
      stripePriceId = await createReplacementPrice(before, after.price);
      previousStripePriceIds = [...new Set([...before.previousStripePriceIds, before.stripePriceId ?? ""])].filter(
        Boolean,
      );
    }
    if (after.name !== before.name && stripePriceId) {
      const price = await stripe.prices.retrieve(stripePriceId);
      const product = typeof price.product === "string" ? price.product : price.product.id;
      await stripe.products.update(product, { name: `CloudVault ${after.name}` });
    }
    plans[id] = { ...after, billingPeriod: "month", stripePriceId, previousStripePriceIds };
  }
  return plans;
};

const prepareSection = async (section: SettingsSection, value: unknown, current: AppSettings) => {
  const schema = appSettingsSchema.shape[section];
  const parsed = schema.safeParse(value);
  if (!parsed.success) {
    throw AppError.badRequest(
      parsed.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`).join("; "),
    );
  }

  switch (section) {
    case "plans":
      return preparePlans(current.plans, parsed.data as AppSettings["plans"]);
    case "chat": {
      const chat = parsed.data as AppSettings["chat"];
      if (!config.ai[chat.provider]) {
        throw AppError.badRequest(`${chat.provider} has no API key on the server, so it can't be the main provider`);
      }
      return chat;
    }
    case "notificationDefaults": {
      const defaults = parsed.data as AppSettings["notificationDefaults"];
      return Object.fromEntries(Object.entries(defaults).filter(([event]) => event in NOTIFICATION_EVENTS));
    }
    default:
      return parsed.data;
  }
};

export const getAdminSettings = async () => {
  const doc = await SettingsModel.findById(APP_SETTINGS_ID)
    .select("updatedAt updatedBy")
    .populate<{ updatedBy: { name: string; email: string } | null }>("updatedBy", "name email")
    .lean();

  return {
    settings: getSettings(),
    version: getSettingsVersion(),
    updatedAt: doc?.updatedAt ?? null,
    updatedBy: doc?.updatedBy ? { name: doc.updatedBy.name, email: doc.updatedBy.email } : null,
    defaults: DEFAULT_SETTINGS,
    notificationCategories: NOTIFICATION_CATEGORIES,
    notificationEvents: (Object.keys(NOTIFICATION_EVENTS) as NotificationEvent[]).map((id) => {
      const event = NOTIFICATION_EVENTS[id] as (typeof NOTIFICATION_EVENTS)[NotificationEvent] & {
        required?: readonly string[];
      };
      return {
        id,
        category: event.category,
        title: event.title,
        description: event.description,
        defaults: event.defaults,
        required: event.required ?? [],
      };
    }),
    chatProviders: (["groq", "openrouter"] as const).map((id) => ({
      id,
      label: id === "groq" ? "Groq" : "OpenRouter",
      configured: Boolean(config.ai[id]),
      defaultModel: config.ai[id]?.model ?? null,
    })),
  };
};

export const updateSettingsSection = async (adminId: string, section: SettingsSection, value: unknown) => {
  const current = getSettings();
  const prepared = await prepareSection(section, value, current);
  const next = { ...current, [section]: prepared } as AppSettings;
  const changes = diff(current[section], next[section], section);
  if (!changes.length) return { changes, version: getSettingsVersion() };
  const saved = await saveSettings(next, adminId);
  return { changes, version: saved.version };
};
