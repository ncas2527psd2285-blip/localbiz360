import { apiRequest } from "../api/client";

export const authService = {
  login: (username: string, password: string) =>
    apiRequest("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    }),

  registerBusiness: (payload: any) =>
    apiRequest("/api/auth/register-business", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  fetchBusinesses: () => apiRequest("/api/businesses"),
};

export default authService;
