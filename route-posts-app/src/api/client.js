import axios from "axios";

const api = axios.create({
  baseURL: "https://route-posts.routemisr.com",
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("topost_token");
  if (token) {
    config.headers.token = token;
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export function extractErrorMessage(err) {
  const data = err?.response?.data;
  if (Array.isArray(data?.errors) && data.errors.length) {
    return data.errors.join(" - ");
  }
  if (typeof data?.errors === "string" && data.errors) {
    return data.errors;
  }
  return data?.message || err?.message || "Something went wrong";
}

export default api;