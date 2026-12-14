import { Router } from "express";
import { authMiddleware } from "../../middleware/auth.middleware.js";
import { activityRouter } from "./activity/activity.routes.js";
import { analyticsRouter } from "./analytics/analytics.routes.js";
import { authRouter } from "./auth/auth.routes.js";
import { browserRouter } from "./browser/browser.routes.js";
import { chatRouter } from "./chat/chat.routes.js";
import { documentsRouter } from "./documents/documents.routes.js";
import { edgeRouter } from "./edge/edge.routes.js";
import { integrationsRouter } from "./integrations/integrations.routes.js";
import { paymentsRouter } from "./payments/payments.routes.js";
import { profileRouter } from "./profile/profile.routes.js";
import { searchRouter } from "./search/search.routes.js";
import { webhooksRouter } from "./webhooks/webhooks.routes.js";

export const v1Router: Router = Router();

v1Router.use("/auth", authRouter);
v1Router.use("/profile", authMiddleware, profileRouter);
v1Router.use("/documents", authMiddleware, documentsRouter);
v1Router.use("/browser", authMiddleware, browserRouter);
v1Router.use("/analytics", authMiddleware, analyticsRouter);
v1Router.use("/activity", authMiddleware, activityRouter);
v1Router.use("/search", authMiddleware, searchRouter);
v1Router.use("/chat", authMiddleware, chatRouter);
v1Router.use("/integrations", authMiddleware, integrationsRouter);
v1Router.use("/payments", authMiddleware, paymentsRouter);
v1Router.use("/webhooks", webhooksRouter);
v1Router.use("/edge", edgeRouter);
