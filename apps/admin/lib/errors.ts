import axios from "axios";
import { ADMIN_VERIFICATION_REQUIRED } from "./constants";

export class UserFacingError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "UserFacingError";
  }
}

export interface AdminApiError extends BaseApiResponse {
  code?: string;
  maintenance?: boolean;
}

const FALLBACK_MESSAGE = "Something went wrong. Please try again.";

export function getErrorMessage(error: unknown) {
  if (error instanceof UserFacingError) return error.message;

  if (axios.isAxiosError<BaseApiResponse>(error)) {
    return error.response?.data?.message ?? FALLBACK_MESSAGE;
  }

  return FALLBACK_MESSAGE;
}

export function getErrorStatus(error: unknown) {
  return axios.isAxiosError(error) ? error.response?.status : undefined;
}

export function isVerificationRequired(error: unknown) {
  return (
    axios.isAxiosError<AdminApiError>(error) &&
    error.response?.status === 403 &&
    error.response.data?.code === ADMIN_VERIFICATION_REQUIRED
  );
}

export function isClientError(error: unknown) {
  const status = getErrorStatus(error);
  return status !== undefined && status >= 400 && status < 500;
}

export function isMaintenance(error: unknown) {
  return (
    axios.isAxiosError<AdminApiError>(error) &&
    error.response?.status === 503 &&
    error.response.data?.maintenance === true
  );
}
