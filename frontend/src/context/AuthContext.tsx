"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import api from "@/lib/axios";
import { User, Role } from "@/types/auth";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";

const TOKEN_KEY = "findwork_token";
const USER_KEY = "findwork_user";

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
  updateUser: (user: User) => void;
  hasRole: (role: Role) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function readStoredUser(): User | null {
  try {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as User;
    if (!parsed || typeof parsed !== "object" || !parsed.id) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const queryClient = useQueryClient();

  const persist = useCallback(
    (newToken: string | null, newUser: User | null) => {
      if (typeof window === "undefined") return;
      if (newToken && newUser) {
        localStorage.setItem(TOKEN_KEY, newToken);
        localStorage.setItem(USER_KEY, JSON.stringify(newUser));
      } else {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
      }
    },
    [],
  );

  useEffect(() => {
    let cancelled = false;

    const restoreSession = async () => {
      const savedToken = localStorage.getItem(TOKEN_KEY);
      if (!savedToken) {
        if (!cancelled) {
          setToken(null);
          setUser(null);
          setIsLoading(false);
        }
        return;
      }

      // Hiển thị ngay thông tin đã lưu để tránh nhấp nháy giao diện
      const savedUser = readStoredUser();
      if (!cancelled && savedUser) {
        setToken(savedToken);
        setUser(savedUser);
      }

      try {
        // Xác thực lại token với backend (token hết hạn hoặc tài khoản bị khóa sẽ bị từ chối)
        const res = await api.get<User>("/auth/me");
        if (cancelled) return;
        setToken(savedToken);
        setUser(res.data);
        persist(savedToken, res.data);
      } catch {
        if (cancelled) return;
        setToken(null);
        setUser(null);
        persist(null, null);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    void restoreSession();

    return () => {
      cancelled = true;
    };
  }, [persist]);

  // Đồng bộ khi interceptor phát hiện token không hợp lệ
  useEffect(() => {
    const handleUnauthorized = () => {
      setToken(null);
      setUser(null);
      queryClient.clear();
    };
    window.addEventListener("findwork:unauthorized", handleUnauthorized);
    return () =>
      window.removeEventListener("findwork:unauthorized", handleUnauthorized);
  }, [queryClient]);

  const login = useCallback(
    (newToken: string, newUser: User) => {
      persist(newToken, newUser);
      setToken(newToken);
      setUser(newUser);
    },
    [persist],
  );

  const logout = useCallback(() => {
    persist(null, null);
    setToken(null);
    setUser(null);
    queryClient.clear();
    router.push("/login");
  }, [persist, queryClient, router]);

  const updateUser = useCallback((newUser: User) => {
    setUser(newUser);
    if (typeof window !== "undefined") {
      const currentToken = localStorage.getItem(TOKEN_KEY);
      if (currentToken) {
        localStorage.setItem(USER_KEY, JSON.stringify(newUser));
      }
    }
  }, []);

  const hasRole = useCallback((role: Role) => user?.role === role, [user]);

  return (
    <AuthContext.Provider
      value={{ user, token, isLoading, login, logout, updateUser, hasRole }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
