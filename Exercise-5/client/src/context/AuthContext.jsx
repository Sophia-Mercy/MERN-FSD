import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { getMeApi, loginApi, logoutApi, registerApi } from "../api/authApi";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sessionMessage, setSessionMessage] = useState("");

  const fetchMe = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getMeApi();
      setUser(res.data.data);
      setSessionMessage("");
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMe();
  }, [fetchMe]);

  const register = async (payload) => {
    return registerApi(payload);
  };

  const login = async (payload) => {
    const res = await loginApi(payload);
    setUser(res.data.data);
    setSessionMessage("");
    return res;
  };

  const logout = async () => {
    try {
      await logoutApi();
    } finally {
      setUser(null);
    }
  };

  const handleUnauthorized = useCallback((msg = "Session expired, please login again.") => {
    setUser(null);
    setSessionMessage(msg);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        sessionMessage,
        setSessionMessage,
        fetchMe,
        register,
        login,
        logout,
        handleUnauthorized,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);