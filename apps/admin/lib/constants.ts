export const BACKEND_URL = process.env.NEXT_PUBLIC_BASE_BACKEND_URL!;
export const API_BASE_URL = `${BACKEND_URL}/api/v1`;
export const FARO_COLLECTOR_URL = process.env.NEXT_PUBLIC_FARO_URL;

export const WEB_APP_HOME_URL = process.env.NEXT_PUBLIC_WEB_APP_URL!;
export const WEB_APP_SIGN_IN_URL = `${WEB_APP_HOME_URL}/auth/sign-in`;

export const ADMIN_OTP_LENGTH = 6;
export const ADMIN_OTP_RESEND_SECONDS = 60;
export const ADMIN_VERIFICATION_REQUIRED = "ADMIN_VERIFICATION_REQUIRED";

export const DEFAULT_PAGE_SIZE = 25;
