import { getRedirectUrl } from "../../../../lib/google-auth.js";
import { assertFeatureEnabled } from "../../../../lib/limits/index.js";

export const getGoogleLoginUrl = () => {
  assertFeatureEnabled("googleSignIn");
  return getRedirectUrl();
};
