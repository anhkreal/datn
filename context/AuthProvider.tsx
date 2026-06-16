"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { fetchCurrentUser, login as apiLogin, logout as apiLogout, updateProfile as apiUpdateProfile, uploadProfileAvatar as apiUploadProfileAvatar } from "@/lib/auth/api";
import type { AuthUser, ProfileUpdatePayload, UserRole } from "@/lib/auth/types";
import { ROLE_CONFIG } from "@/lib/navigation";

interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (username: string, password: string, rememberMe?: boolean, redirectTo?: string | null) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  updateProfile: (payload: ProfileUpdatePayload) => Promise<AuthUser>;
  uploadAvatar: (file: File) => Promise<AuthUser>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function resolvePostLoginPath(
  user: AuthUser,
  redirectTo?: string | null,
): string {
  if (
    redirectTo &&
    redirectTo.startsWith("/") &&
    !redirectTo.startsWith("//") &&
    redirectTo !== "/dang-nhap"
  ) {
    return redirectTo;
  }
  return user.login_redirect;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    fetchCurrentUser()
      .then((currentUser) => {
        if (active) {
          setUser(currentUser);
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(
    async (
      username: string,
      password: string,
      rememberMe = false,
      redirectTo?: string | null,
    ) => {
      const result = await apiLogin(username, password, rememberMe);
      setUser(result.user);
      router.push(resolvePostLoginPath(result.user, redirectTo));
    },
    [router],
  );

  const logout = useCallback(async () => {
    await apiLogout();
    setUser(null);
    router.push("/dang-nhap");
  }, [router]);

  const refreshUser = useCallback(async () => {
    const currentUser = await fetchCurrentUser();
    setUser(currentUser);
  }, []);

  const updateProfile = useCallback(async (payload: ProfileUpdatePayload) => {
    const updatedUser = await apiUpdateProfile(payload);
    setUser(updatedUser);
    return updatedUser;
  }, []);

  const uploadAvatar = useCallback(async (file: File) => {
    const updatedUser = await apiUploadProfileAvatar(file);
    setUser(updatedUser);
    return updatedUser;
  }, []);

  const value = useMemo(
    () => ({
      user,
      isLoading,
      isAuthenticated: Boolean(user),
      login,
      logout,
      refreshUser,
      updateProfile,
      uploadAvatar,
    }),
    [user, isLoading, login, logout, refreshUser, updateProfile, uploadAvatar],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}

export function getRoleLabel(role: UserRole): string {
  return ROLE_CONFIG[role].roleLabel;
}

export function getUserDisplayName(user: AuthUser | null, role: UserRole): string {
  return user?.full_name ?? ROLE_CONFIG[role].userName;
}

export function getUserAvatar(user: AuthUser | null, role: UserRole): string {
  return user?.avatar_url ?? ROLE_CONFIG[role].avatar;
}
