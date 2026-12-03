
import {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
} from "react";

import {
  loginUser,
  logout as logoutRequest,
  getCurrentUser,
} from "../api/auth";

import {
  setAuthToken,
  clearAuthSession,
} from "../api/axios";

const AuthContext = createContext(null);

// Read stored user
function getStoredUser() {
  try {
    return JSON.parse(
      sessionStorage.getItem("nexcart-auth-user") || "null"
    );
  } catch {
    return null;
  }
}

// Normalize user data
function normalizeUser(user, fallbackEmail = "") {
  return {
    id: user._id ?? user.id,
    username: user.username ?? user.name ?? "",
    email: user.email ?? fallbackEmail,
    role: user.role,
  };
}

// Save user information
function storeUser(user) {
  sessionStorage.setItem(
    "nexcart-auth-user",
    JSON.stringify(user)
  );

  sessionStorage.setItem(
    "adminName",
    user.username || user.email || "Admin"
  );
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getStoredUser);

  const [token, setToken] = useState(() =>
    sessionStorage.getItem("nexcart-token")
  );

  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Clear local authentication
  const clearSession = useCallback(() => {
    clearAuthSession();
    setUser(null);
    setToken(null);
  }, []);

  // Login
  const login = useCallback(async (credentials) => {
    try {
      const response = await loginUser(credentials);

      const receivedToken = response?.token;
      const receivedUser = response?.user;

      if (!receivedToken || !receivedUser) {
        throw new Error(
          "The server returned an incomplete login response."
        );
      }

      if (receivedUser.role?.toLowerCase() !== "admin") {
        throw new Error(
          "Access denied. Administrator permissions are required."
        );
      }

      const authenticatedUser = normalizeUser(
        receivedUser,
        credentials.email
      );

      setAuthToken(receivedToken);
      storeUser(authenticatedUser);

      setToken(receivedToken);
      setUser(authenticatedUser);

      return authenticatedUser;

    } catch (error) {
      clearSession();
      throw error;
    }
  }, [clearSession]);

  // Validate current session using the API
  const validateSession = useCallback(async () => {
    const storedToken =
      sessionStorage.getItem("nexcart-token");

    if (!storedToken) {
      clearSession();
      return null;
    }

    try {
      const response = await getCurrentUser();

      const receivedUser =
        response?.data?.user ??
        response?.user ??
        response?.data ??
        response;

      if (receivedUser?.role?.toLowerCase() !== "admin") {
        clearSession();
        return null;
      }

      const authenticatedUser =
        normalizeUser(receivedUser);

      storeUser(authenticatedUser);

      setUser(authenticatedUser);
      setToken(storedToken);

      return authenticatedUser;

    } catch (error) {
      const status = error.response?.status;

      if (status === 401 || status === 403) {
        clearSession();
        return null;
      }

      throw error;
    }
  }, [clearSession]);

  // Logout
  const logout = useCallback(async () => {
    setIsLoggingOut(true);

    try {
      await logoutRequest();
    } finally {
      clearSession();
      setIsLoggingOut(false);
    }
  }, [clearSession]);

  const isAuthenticated =
    Boolean(token) &&
    user?.role?.toLowerCase() === "admin";

  const value = useMemo(() => ({
    user,
    token,
    isAuthenticated,
    isLoggingOut,
    login,
    logout,
    clearSession,
    validateSession,
  }), [
    user,
    token,
    isAuthenticated,
    isLoggingOut,
    login,
    logout,
    clearSession,
    validateSession,
  ]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// Custom authentication hook
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used within AuthProvider."
    );
  }

  return context;
}
