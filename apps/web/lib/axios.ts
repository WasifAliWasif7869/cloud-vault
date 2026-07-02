import axios, { AxiosRequestConfig } from "axios";

const axiosApi = axios.create({
  baseURL: process.env.NEXT_PUBLIC_BASE_BACKEND_URL,
  withCredentials: true,
});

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
