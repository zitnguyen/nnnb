// src/hooks/useAuth.ts
import { useEffect, useMemo, useState, useCallback, useRef } from "react";
import {
  type User,
  login as apiLogin,
  logout as apiLogout,
  checkLoginStatus as apiCheckLoginStatus,
  rememberIsOn,
  rememberSaveCreds,
  prefillSetAfterLogout,
} from "@/api/dang-nhap-api";

const TAB_KEY = "tab_session_alive";
const AUTH_USER_KEY = "auth_user";
const AUTH_LOGIN_AT_KEY = "auth_login_at";
/** Grace period: không clear user khi API 401/lỗi nếu vừa đăng nhập (persist qua refresh) */
const RECENT_LOGIN_MS = 2 * 60 * 1000;

function getStoredUser(): User | null {
  try {
    const raw = sessionStorage.getItem(AUTH_USER_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
}

function getStoredLoginAt(): number {
  const raw = sessionStorage.getItem(AUTH_LOGIN_AT_KEY);
  if (!raw) return 0;
  const n = Number(raw);
  return Number.isFinite(n) ? n : 0;
}

export interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (
    emailOrPhone: string,
    password: string,
    opts?: { remember?: boolean }
  ) => Promise<boolean>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
}

export const useAuthProvider = (): AuthContextType => {
  const [user, setUser] = useState<User | null>(() => getStoredUser());
  const [isLoading, setIsLoading] = useState(true);
  const lastLoginAtRef = useRef(0);

  const checkAuth = useCallback(async () => {
    try {
      setIsLoading(true);
      const status = await apiCheckLoginStatus();
      if (status.isLoggedIn && status.user) {
        const tabAlive = sessionStorage.getItem(TAB_KEY) === "1";
        if (!rememberIsOn() && !tabAlive) {
          try {
            await apiLogout();
          } catch {}
          sessionStorage.removeItem(TAB_KEY);
          sessionStorage.removeItem(AUTH_USER_KEY);
          sessionStorage.removeItem(AUTH_LOGIN_AT_KEY);
          setUser(null);
        } else {
          setUser(status.user);
          sessionStorage.setItem(AUTH_USER_KEY, JSON.stringify(status.user));
          if (rememberIsOn()) {
            sessionStorage.setItem(TAB_KEY, "1");
          }
        }
      } else {
        const loginAt = Math.max(
          lastLoginAtRef.current || 0,
          getStoredLoginAt()
        );
        const recentlyLoggedIn = Date.now() - loginAt < RECENT_LOGIN_MS;
        if (recentlyLoggedIn && getStoredUser()) return;
        sessionStorage.removeItem(AUTH_USER_KEY);
        sessionStorage.removeItem(AUTH_LOGIN_AT_KEY);
        setUser(null);
      }
    } catch {
      const loginAt = Math.max(
        lastLoginAtRef.current || 0,
        getStoredLoginAt()
      );
      const recentlyLoggedIn = Date.now() - loginAt < RECENT_LOGIN_MS;
      if (recentlyLoggedIn && getStoredUser()) return;
      sessionStorage.removeItem(AUTH_USER_KEY);
      sessionStorage.removeItem(AUTH_LOGIN_AT_KEY);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const login = useCallback(
    async (
      emailOrPhone: string,
      password: string,
      opts?: { remember?: boolean }
    ): Promise<boolean> => {
      try {
        const res = await apiLogin(emailOrPhone, password);
        if (res?.user) {
          const now = Date.now();
          lastLoginAtRef.current = now;
          setUser(res.user);
          sessionStorage.setItem(AUTH_USER_KEY, JSON.stringify(res.user));
          sessionStorage.setItem(AUTH_LOGIN_AT_KEY, String(now));
          sessionStorage.setItem(TAB_KEY, "1");
          if (opts?.remember || rememberIsOn()) {
            rememberSaveCreds({ login: emailOrPhone, password });
          }
          await new Promise((resolve) => setTimeout(resolve, 50));
          return true;
        }
        return false;
      } catch {
        return false;
      }
    },
    []
  );

  const logout = useCallback(async () => {
    try {
      await apiLogout();
    } finally {
      prefillSetAfterLogout();
      sessionStorage.removeItem(TAB_KEY);
      sessionStorage.removeItem(AUTH_USER_KEY);
      sessionStorage.removeItem(AUTH_LOGIN_AT_KEY);
      setUser(null);
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  return useMemo(
    () => ({
      user,
      isAuthenticated: !!user,
      isLoading,
      login,
      logout,
      checkAuth,
    }),
    [user, isLoading, login, logout, checkAuth]
  );
};
