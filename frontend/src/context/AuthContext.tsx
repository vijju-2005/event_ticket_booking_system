import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { api, type ApiResponse } from "../api";
import type { User } from "../types";

interface AuthState {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, confirmPassword: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const stored = localStorage.getItem("auth");
    return stored ? JSON.parse(stored).user : null;
  });
  const [token, setToken] = useState<string | null>(() => {
    const stored = localStorage.getItem("auth");
    return stored ? JSON.parse(stored).token : null;
  });

  if (token) api.defaults.headers.common.Authorization = `Bearer ${token}`;

  const completeAuth = (data: { user: User; token: string }) => {
    setUser(data.user);
    setToken(data.token);
    localStorage.setItem("auth", JSON.stringify(data));
    api.defaults.headers.common.Authorization = `Bearer ${data.token}`;
  };

  const login = async (email: string, password: string) => {
    const response = await api.post<ApiResponse<{ user: User; token: string }>>("/auth/login", { email, password });
    completeAuth(response.data.data);
  };

  const register = async (name: string, email: string, password: string, confirmPassword: string) => {
    const response = await api.post<ApiResponse<{ user: User; token: string }>>("/auth/register", {
      name, email, password, confirmPassword
    });
    completeAuth(response.data.data);
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("auth");
    delete api.defaults.headers.common.Authorization;
  };

  const value = useMemo(() => ({ user, token, login, register, logout }), [user, token]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
