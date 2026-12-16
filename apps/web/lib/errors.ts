import axios from "axios";

export class UserFacingError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "UserFacingError";
  }
}

export const isMaintenanceError = (error: unknown) =>
  axios.isAxiosError<BaseApiResponse & { maintenance?: boolean }>(error) &&
  error.response?.status === 503 &&
  Boolean(error.response.data?.maintenance);
