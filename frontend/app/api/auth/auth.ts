// signUp.ts
import api from "@/lib/axios";
import { useAuthStore } from "@/stores/authStore";
export const signUp = async (formData: any) => {
  const response = await api.post("/signup", formData);

  if (response.data.message == "Success") {
    useAuthStore.getState().login(response.data.userData);
    // Store in a secure HTTP-only cookie
  }
  return response.data;
};

export const signIn = async (formData: { email: string; password: string }) => {
  const response = await api.post("/signin", formData);

  if (response.data.message === "Success") {
    useAuthStore.getState().login(response.data.userData);
  }

  return response.data;
};

export const signout = async () => {
  const response = await api.get("/signout");

  if (response.data.message === "Success") {
    useAuthStore.getState().logout();
  }

  return response.data;
};
