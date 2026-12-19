import { Router } from "express";
import { z } from "zod";
import { adminVerifiedMiddleware } from "../../../middleware/admin.middleware.js";
import { adminCodeRateLimit } from "../../../middleware/rate-limit.middleware.js";
import { validateSchema } from "../../../middleware/validator.middleware.js";
import {
  deleteAdminUser,
  getAdminAppSettings,
  getAdminAuditLog,
  getAdminFailedFiles,
  getAdminLargestFiles,
  getAdminOverview,
  getAdminQueueJobs,
  getAdminQueues,
  getAdminUser,
  getAdminUsers,
  getMyAdminSession,
  lockMyAdminSession,
  patchAdminUser,
  pauseAdminQueue,
  postAdminBroadcast,
  putAdminAppSettings,
  removeAdminQueueJob,
  resetAdminUserUsage,
  retryAdminFile,
  retryAdminQueueFailed,
  retryAdminQueueJob,
  sendMyAdminCode,
  signOutAdminUser,
  suspendAdminUser,
  unsuspendAdminUser,
  verifyMyAdminCode,
} from "./admin.controller.js";
import {
  broadcastSchema,
  listAuditLogSchema,
  listJobsSchema,
  listUsersSchema,
  suspendUserSchema,
  updateSettingsSchema,
  updateUserSchema,
  verifyAdminCodeSchema,
} from "./admin.schema.js";

export const adminRouter: Router = Router();

adminRouter.get("/session", getMyAdminSession);
adminRouter.post("/session/code", adminCodeRateLimit, sendMyAdminCode);
adminRouter.post("/session/verify", validateSchema(verifyAdminCodeSchema), verifyMyAdminCode);
adminRouter.post("/session/lock", lockMyAdminSession);

adminRouter.use(adminVerifiedMiddleware);

adminRouter.get("/overview", getAdminOverview);

adminRouter.get("/users", validateSchema(listUsersSchema), getAdminUsers);
adminRouter.get("/users/:userId", getAdminUser);
adminRouter.patch("/users/:userId", validateSchema(updateUserSchema), patchAdminUser);
adminRouter.post("/users/:userId/suspend", validateSchema(suspendUserSchema), suspendAdminUser);
adminRouter.post("/users/:userId/unsuspend", unsuspendAdminUser);
adminRouter.post("/users/:userId/sign-out", signOutAdminUser);
adminRouter.post("/users/:userId/reset-usage", resetAdminUserUsage);
adminRouter.delete("/users/:userId", deleteAdminUser);

adminRouter.get("/settings", getAdminAppSettings);
adminRouter.put("/settings", validateSchema(updateSettingsSchema), putAdminAppSettings);

adminRouter.get("/queues", getAdminQueues);
adminRouter.get("/queues/:queue/jobs", validateSchema(listJobsSchema), getAdminQueueJobs);
adminRouter.post("/queues/:queue/retry-failed", retryAdminQueueFailed);
adminRouter.post("/queues/:queue/pause", validateSchema(z.object({ paused: z.boolean() })), pauseAdminQueue);
adminRouter.post("/queues/:queue/jobs/:jobId/retry", retryAdminQueueJob);
adminRouter.delete("/queues/:queue/jobs/:jobId", removeAdminQueueJob);

adminRouter.get("/files/failed", getAdminFailedFiles);
adminRouter.get("/files/largest", getAdminLargestFiles);
adminRouter.post(
  "/files/retry",
  validateSchema(z.object({ documentId: z.string().min(1).max(128), userId: z.string().regex(/^[a-f\d]{24}$/i) })),
  retryAdminFile,
);

adminRouter.post("/broadcasts", validateSchema(broadcastSchema), postAdminBroadcast);

adminRouter.get("/audit-log", validateSchema(listAuditLogSchema), getAdminAuditLog);
