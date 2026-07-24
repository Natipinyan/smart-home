import React, { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get("/api/auth/check", { withCredentials: true })
      .then((res) => { if (res.data.loggedIn) setUser(res.data.user); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const login = async (userName, password) => {
    const res = await axios.post("/api/auth/login", { userName, password }, { withCredentials: true });
    if (res.data.loggedIn) setUser({ userName });
    return res.data;
  };

  const logout = async () => {
    await axios.post("/api/auth/logout", {}, { withCredentials: true });
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
