import axios, { AxiosRequestConfig } from "axios";
import { API_BASE_URL } from "./constants";
import { getBrowserTimezone } from "./date";
import { clearDesktopSession } from "./desktop-session";
import { AUTH_PATH_PREFIX, ROUTES } from "./routes";

const axiosApi = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

axiosApi.interceptors.request.use((request) => {
  if (typeof window !== "undefined") {
    request.headers.set("X-Timezone", getBrowserTimezone());
  }
  return request;
});

axiosApi.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (
      axios.isAxiosError(error) &&
      error.response?.status === 401 &&
      typeof window !== "undefined" &&
      !window.location.pathname.startsWith(AUTH_PATH_PREFIX)
    ) {
      void clearDesktopSession().finally(() =>
        window.location.assign(ROUTES.AUTH_SIGN_IN),
      );
    }

    return Promise.reject(error);
  },
);

export const get = <Response>(url: string, options?: AxiosRequestConfig) =>
  axiosApi.get<Response>(url, { ...options });

export const post = async <Response, PayloadStructure = unknown>(
  url: string,
  data?: PayloadStructure,
  options?: AxiosRequestConfig,
) => axiosApi.post<Response>(url, data, { ...options });

export const put = async <Response, PayloadStructure = unknown>(
  url: string,
  data?: PayloadStructure,
  options?: AxiosRequestConfig,
) => axiosApi.put<Response>(url, data, { ...options });

export const patch = async <Response, PayloadStructure = unknown>(
  url: string,
  data?: PayloadStructure,
  options?: AxiosRequestConfig,
) => axiosApi.patch<Response>(url, data, { ...options });

export const del = async <Response>(
  url: string,
  options?: AxiosRequestConfig,
) => axiosApi.delete<Response>(url, { ...options });
