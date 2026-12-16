import { createContext, useContext, useEffect, useState } from "react";
import api from "../api/axios";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sessionExpiredMessage, setSessionExpiredMessage] = useState("");

  const restoreSession = async () => {
    try {
      const res = await api.get("/auth/me");
      const userData = res.data?.user || res.data?.data || res.data;
      setUser(userData && userData.email ? userData : null);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    restoreSession();

    const handleExpired = () => {
      setUser(null);
      setSessionExpiredMessage("Session expired. Please log in again.");
    };

    window.addEventListener("auth:expired", handleExpired);
    return () => window.removeEventListener("auth:expired", handleExpired);
  }, []);

  const register = async (payload) => {
    const res = await api.post("/auth/register", payload);
    return res.data;
  };

  const login = async (payload) => {
    setSessionExpiredMessage("");
    const res = await api.post("/auth/login", payload);
    const userData = res.data?.user || res.data?.data || res.data;
    setUser(userData && userData.email ? userData : null);
    return res.data;
  };

  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } finally {
      setUser(null);
    }
  };

  const refreshUser = async () => {
    const res = await api.get("/auth/me");
    const userData = res.data?.user || res.data?.data || res.data;
    setUser(userData && userData.email ? userData : null);
    return userData;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        sessionExpiredMessage,
        clearSessionExpiredMessage: () => setSessionExpiredMessage(""),
        register,
        login,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}