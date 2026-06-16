const ACCESS_KEY = "lms_access_token";
const REFRESH_KEY = "lms_refresh_token";
const ROLE_KEY = "lms_role";

const COOKIE_MAX_AGE = 60 * 60 * 24 * 7;

function setCookie(name: string, value: string, maxAge = COOKIE_MAX_AGE) {
  if (typeof document === "undefined") {
    return;
  }
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAge}; SameSite=Lax`;
}

function clearCookie(name: string) {
  if (typeof document === "undefined") {
    return;
  }
  document.cookie = `${name}=; path=/; max-age=0`;
}

export function saveAuthSession(access: string, refresh: string, role: string) {
  localStorage.setItem(ACCESS_KEY, access);
  localStorage.setItem(REFRESH_KEY, refresh);
  setCookie("lms_access_token", access);
  setCookie("lms_refresh_token", refresh, COOKIE_MAX_AGE * 4);
  setCookie("lms_role", role);
}

export function clearAuthSession() {
  localStorage.removeItem(ACCESS_KEY);
  localStorage.removeItem(REFRESH_KEY);
  clearCookie("lms_access_token");
  clearCookie("lms_refresh_token");
  clearCookie("lms_role");
}

export function getAccessToken(): string | null {
  if (typeof window === "undefined") {
    return null;
  }
  return localStorage.getItem(ACCESS_KEY);
}

export function getRefreshToken(): string | null {
  if (typeof window === "undefined") {
    return null;
  }
  return localStorage.getItem(REFRESH_KEY);
}

export function getStoredRole(): string | null {
  if (typeof window === "undefined") {
    return null;
  }
  return localStorage.getItem(ROLE_KEY) ?? null;
}

export function saveStoredRole(role: string) {
  localStorage.setItem(ROLE_KEY, role);
}
