import { createContext, useContext, useEffect, useState } from "react";
import { api } from "../api/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // Only "loading" if there is a token to check
  const [loading, setLoading] = useState(() =>
    Boolean(localStorage.getItem("loomcode_token")),
  );

  useEffect(() => {
    if (!localStorage.getItem("loomcode_token")) return;
    api
      .get("/auth/me")
      .then((data) => setUser(data.user))
      .catch(() => localStorage.removeItem("loomcode_token"))
      .finally(() => setLoading(false));
  }, []);

  const saveSession = (data) => {
    localStorage.setItem("loomcode_token", data.token);
    setUser(data.user);
  };

  const login = async (email, password) =>
    saveSession(await api.post("/auth/login", { email, password }));

  const signup = async (name, email, password) =>
    saveSession(await api.post("/auth/signup", { name, email, password }));

  const logout = () => {
    localStorage.removeItem("loomcode_token");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);
