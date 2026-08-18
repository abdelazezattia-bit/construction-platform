import axiosInstance from "@/shared/lib/axios";

export const api = {
  get: axiosInstance.get,

  post: axiosInstance.post,

  patch: axiosInstance.patch,

  put: axiosInstance.put,

  delete: axiosInstance.delete,
};