import axios, { AxiosRequestConfig } from "axios";

const axiosApi = axios.create({
  baseURL: process.env.NEXT_PUBLIC_BASE_BACKEND_URL,
  withCredentials: true,
});

export const get = (url: string, options?: AxiosRequestConfig) =>
  axiosApi.get(url, { ...options });

export const post = async <T>(
  url: string,
  data?: T,
  options?: AxiosRequestConfig,
) => axiosApi.post(url, data, { ...options });
