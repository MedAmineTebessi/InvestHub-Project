// lib/axios.ts
import axios from "axios";
import { useAuthStore } from "@/stores/authStore";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_BACKEND_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().user?.api_token;
    console.log("Intercepted token:", token); // 🔍 Add this
    if (token) {
      config.headers.Authorization = token; // No Bearer, as per your setup
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
