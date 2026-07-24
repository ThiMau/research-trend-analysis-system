import axiosClient from "../Api/axiosClient";

const AUTH_TOKEN_KEY = "token";
const AUTH_ROLE_KEY = "role";
const AUTH_PREMIUM_KEY = "premium";

const saveAuthData = (token, role, premium) => {
  if (token) localStorage.setItem(AUTH_TOKEN_KEY, token);
  if (role) localStorage.setItem(AUTH_ROLE_KEY, role);
  if (premium !== undefined) localStorage.setItem(AUTH_PREMIUM_KEY, String(premium));
};

const clearAuthData = () => {
  localStorage.removeItem(AUTH_TOKEN_KEY);
  localStorage.removeItem(AUTH_ROLE_KEY);
  localStorage.removeItem(AUTH_PREMIUM_KEY);
};

const authService = {
  login: async (data) => {
    const response = await axiosClient.post("/auth/login", data);

    const token = response?.data?.result?.token;
    const role = response?.data?.result?.role;
    const premium = response?.data?.result?.isPremium !== undefined 
      ? response?.data?.result?.isPremium 
      : response?.data?.result?.premium;

    saveAuthData(token, role, premium);

    return response.data;
  },

  register: async (data) => {
    const response = await axiosClient.post("/auth/register", data);
    return response.data;
  },

  verifyEmail: async (data) => {
    const response = await axiosClient.post("/auth/verify-email", data);
    return response.data;
  },

  forgotPassword: async (data) => {
    const response = await axiosClient.post("/auth/forgot-password", data);
    return response.data;
  },

  resetPassword: async (data) => {
    const response = await axiosClient.post("/auth/reset-password", data);
    return response.data;
  },

  logout: () => {
    clearAuthData();
    sessionStorage.clear();
  },

  isAuthenticated: () => {
    return !!localStorage.getItem(AUTH_TOKEN_KEY);
  },
};

export default authService;
