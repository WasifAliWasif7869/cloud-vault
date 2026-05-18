import { Axios, AxiosRequestConfig } from "axios";

const axiosApi = new Axios({
  baseURL: process.env.NEXT_PUBLIC_BASE_BACKEND_URL,
});

export const get = (url: string, options?: AxiosRequestConfig) =>
  axiosApi.get(url, { ...options });

export const post = <T>(url: string, data?: T, options?: AxiosRequestConfig) =>
  axiosApi.post(url, data, { ...options });
