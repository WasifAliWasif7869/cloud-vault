import { Router } from "express";
import { authValidator } from "../../middleware/auth-validator.js";
import { authRouter } from "./auth/auth.routes.js";
import { integrationsRouter } from "./integrations/integrations.routes.js";
import { myUploadRouter } from "./my-uploads/my-uploads.routes.js";
import { profileRouter } from "./profile/profile.routes.js";

export const v1Router: Router = Router();

v1Router.use("/auth", authRouter);
v1Router.use("/profile", authValidator, profileRouter);
v1Router.use("/my-uploads", authValidator, myUploadRouter);
v1Router.use("/integrations", authValidator, integrationsRouter);
