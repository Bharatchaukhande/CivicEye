import axios from "axios";

export const BASE_URL = (import.meta.env.VITE_API_BASE_URL || "http://localhost:8080").replace(/\/$/, "");
export const API_URL = `${BASE_URL}/api`;

const api = axios.create({
  baseURL: API_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  const path = config.url || "";
  const publicGet = config.method === "get" && /^\/(posts|profiles|locations)(\/|$)/.test(path) && !/\/votes$/.test(path);
  if (token && !path.startsWith("/auth/") && !publicGet && !config.skipAuth) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  // Allow browser to generate multipart headers
  if (config.data instanceof FormData) {
    config.headers.delete("Content-Type");
  }

  return config;
});

api.interceptors.response.use(response => response, error => {
  const config = error.config;
  if (error.response?.status === 401 && config?.method === "get" && /\/votes$/.test(config.url || "") && !config.skipAuth) {
    config.skipAuth = true;
    delete config.headers.Authorization;
    return api(config);
  }
  return Promise.reject(error);
});

export function getImageUrl(path) {
  if (!path) return null;

  if (path.startsWith("http")) {
    return path;
  }

  return `${BASE_URL}${path}`;
}

export function getErrorMessage(
  error,
  fallback = "Something went wrong."
) {
  return (
    error.response?.data?.message ||
    error.response?.data?.detail ||
    error.response?.data?.error ||
    fallback
  );
}

export default api;
