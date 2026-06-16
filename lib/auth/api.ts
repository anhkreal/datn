import type { AuthErrorResponse, AuthUser, LoginResponse, ProfileUpdatePayload } from "@/lib/auth/types";
import {
  clearAuthSession,
  getAccessToken,
  getRefreshToken,
  saveAuthSession,
  saveStoredRole,
} from "@/lib/auth/storage";

import { resolveUploadApiBase } from "@/lib/api/http";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "";

function resolveAuthApiBase(): string {
  return resolveUploadApiBase() || API_BASE.replace(/\/$/, "");
}

async function parseJson<T>(response: Response): Promise<T> {
  const data = (await response.json()) as T;
  return data;
}

async function authFetch<T>(
  path: string,
  options: RequestInit = {},
  retry = true,
): Promise<T> {
  const headers = new Headers(options.headers);
  if (!headers.has("Content-Type") && options.body && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  const accessToken = getAccessToken();
  if (accessToken) {
    headers.set("Authorization", `Bearer ${accessToken}`);
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 401 && retry && getRefreshToken()) {
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      return authFetch<T>(path, options, false);
    }
  }

  if (!response.ok) {
    const error = await parseJson<AuthErrorResponse>(response);
    throw new Error(error.detail || "Yêu cầu thất bại.");
  }

  return parseJson<T>(response);
}

export async function login(
  username: string,
  password: string,
  rememberMe = false,
): Promise<LoginResponse> {
  const response = await fetch(`${API_BASE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      username,
      password,
      remember_me: rememberMe,
    }),
  });

  if (!response.ok) {
    const error = await parseJson<AuthErrorResponse>(response);
    throw new Error(error.detail || "Đăng nhập thất bại.");
  }

  const data = await parseJson<LoginResponse>(response);
  saveAuthSession(data.access, data.refresh, data.user.role);
  saveStoredRole(data.user.role);
  return data;
}

export async function refreshAccessToken(): Promise<boolean> {
  const refresh = getRefreshToken();
  if (!refresh) {
    clearAuthSession();
    return false;
  }

  try {
    const response = await fetch(`${API_BASE}/api/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh }),
    });

    if (!response.ok) {
      clearAuthSession();
      return false;
    }

    const data = await parseJson<{ access: string; user: AuthUser }>(response);
    saveAuthSession(data.access, refresh, data.user.role);
    saveStoredRole(data.user.role);
    return true;
  } catch {
    clearAuthSession();
    return false;
  }
}

export async function fetchCurrentUser(): Promise<AuthUser | null> {
  if (!getAccessToken()) {
    return null;
  }

  try {
    return await authFetch<AuthUser>("/api/auth/me");
  } catch {
    return null;
  }
}

export async function uploadProfileAvatar(file: File): Promise<AuthUser> {
  const formData = new FormData();
  formData.append("avatar", file);

  const base = resolveAuthApiBase();
  const headers = new Headers();
  const accessToken = getAccessToken();
  if (accessToken) {
    headers.set("Authorization", `Bearer ${accessToken}`);
  }

  const response = await fetch(`${base}/api/auth/me/avatar`, {
    method: "POST",
    headers,
    body: formData,
  });

  if (!response.ok) {
    const error = await parseJson<AuthErrorResponse>(response);
    throw new Error(error.detail || "Không thể tải ảnh đại diện.");
  }

  return parseJson<AuthUser>(response);
}

export async function updateProfile(payload: ProfileUpdatePayload): Promise<AuthUser> {
  return authFetch<AuthUser>("/api/auth/me", {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export async function logout(): Promise<void> {
  const refresh = getRefreshToken();

  try {
    if (refresh) {
      await authFetch("/api/auth/logout", {
        method: "POST",
        body: JSON.stringify({ refresh }),
      });
    }
  } catch {
    // Session may already be invalid — still clear local state.
  } finally {
    clearAuthSession();
  }
}
