// This file configures a shared Axios client for communicating with your backend API.


// Shared Axios client for API requests and authentication.
import axios from "axios";

// const ApiLink = "https://e-commerce-api-3wara.vercel.app/"


// API configuration

// API Configuration
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.trim();

if (!API_BASE_URL) {
  throw new Error(
    "Missing VITE_API_BASE_URL. Please configure it in your .env file."
  );
}

// Restore JWT after page refresh
let authToken =
  sessionStorage.getItem("nexcart-token") || null;

// Shared Axios Instance
export const api = axios.create({
  baseURL: API_BASE_URL.replace(/\/+$/, ""),
  timeout: 15000,
  withCredentials: true,

  headers: {
    Accept: "application/json",
  },
});

// Set or Clear Authentication Token
export function setAuthToken(token) {
  if (token !== null && typeof token !== "string") {
    throw new TypeError(
      "The authentication token must be a string or null."
    );
  }

  authToken = token?.trim() || null;

  if (authToken) {
    sessionStorage.setItem(
      "nexcart-token",
      authToken
    );
  } else {
    sessionStorage.removeItem("nexcart-token");
  }
}

// Clear Authentication Session
export function clearAuthSession() {
  setAuthToken(null);

  sessionStorage.removeItem("nexcart-auth-user");
  sessionStorage.removeItem("adminName");
}

// Request Interceptor
api.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem("nexcart-token");

    if (token) {
      config.headers.set(
        "Authorization",
        `Bearer ${token}`
      );
    } else {
      config.headers.delete("Authorization");
    }

    return config;
  },

  (error) => Promise.reject(error)
);

// Response Interceptor
api.interceptors.response.use(
  (response) => response,

  (error) => {
    const status = error.response?.status;

    const requestUrl = String(
      error.config?.url || ""
    );

    const isPublicAuthRequest = [
      "/auth/login",
      "/auth/register/",
      "/auth/forgot-password/",
    ].some((path) => requestUrl.includes(path));

    if (status === 401 && !isPublicAuthRequest) {
      clearAuthSession();

      if (window.location.pathname !== "/login") {
        window.location.replace("/login");
      }
    }

    return Promise.reject(error);
  }
);
