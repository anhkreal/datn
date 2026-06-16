import {
  clearAuthSession,
  getAccessToken,
  getRefreshToken,
} from "@/lib/auth/storage";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "";

/** Base URL for JSON API calls (may use Next.js rewrite when API_BASE is empty). */
export function resolveApiBase(): string {
  return API_BASE.replace(/\/$/, "");
}

/**
 * Base URL for large multipart uploads — bypasses Next.js proxy in local dev
 * to avoid proxyTimeout on big video files.
 */
export function resolveUploadApiBase(): string {
  const explicit = resolveApiBase();
  if (explicit) return explicit;
  if (typeof window !== "undefined") {
    return (process.env.NEXT_PUBLIC_UPLOAD_API_URL ?? "http://127.0.0.1:8000").replace(/\/$/, "");
  }
  return "";
}

export function formatApiError(body: unknown): string {
  if (!body || typeof body !== "object") {
    return "Yêu cầu thất bại.";
  }

  const record = body as Record<string, unknown>;
  if (typeof record.detail === "string") {
    const parts = [record.detail];
    if (Array.isArray(record.issues) && record.issues.length > 0) {
      parts.push(...record.issues.map(String));
    }
    return parts.join("\n");
  }

  const messages: string[] = [];
  for (const [key, value] of Object.entries(record)) {
    if (Array.isArray(value)) {
      messages.push(`${key}: ${value.map(String).join(", ")}`);
    } else if (value && typeof value === "object") {
      for (const [nestedKey, nestedValue] of Object.entries(
        value as Record<string, unknown>,
      )) {
        if (Array.isArray(nestedValue)) {
          messages.push(`${key}.${nestedKey}: ${nestedValue.map(String).join(", ")}`);
        }
      }
    }
  }

  return messages[0] ?? "Yêu cầu thất bại.";
}

async function parseJson<T>(response: Response): Promise<T> {
  return (await response.json()) as T;
}

async function refreshAccessToken(): Promise<boolean> {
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
    const data = await parseJson<{ access: string }>(response);
    localStorage.setItem("lms_access_token", data.access);
    document.cookie = `lms_access_token=${encodeURIComponent(data.access)}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax`;
    return true;
  } catch {
    clearAuthSession();
    return false;
  }
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
  retry = true,
): Promise<T> {
  const headers = new Headers(options.headers);
  if (
    !headers.has("Content-Type") &&
    options.body &&
    !(options.body instanceof FormData)
  ) {
    headers.set("Content-Type", "application/json");
  }

  const accessToken = getAccessToken();
  if (accessToken) {
    headers.set("Authorization", `Bearer ${accessToken}`);
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  }).catch((error: unknown) => {
    if (error instanceof TypeError) {
      throw new Error(
        "Không kết nối được backend API. Hãy chạy Django ở port 8000 và thử lại.",
      );
    }
    throw error;
  });

  if (response.status === 401 && retry && getRefreshToken()) {
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      return apiFetch<T>(path, options, false);
    }
  }

  if (!response.ok) {
    let message = `Yêu cầu thất bại (${response.status}).`;
    const contentType = response.headers.get("content-type") ?? "";

    try {
      if (contentType.includes("application/json")) {
        const error = await parseJson<unknown>(response);
        message = formatApiError(error);
      } else {
        const text = (await response.text()).trim();
        if (response.status === 404) {
          message =
            `Không tìm thấy API ${path}. Hãy khởi động lại backend Django và chạy migrate.`;
        } else if (response.status === 502 || response.status === 503) {
          message =
            "Backend Django chưa chạy hoặc Next.js không proxy được tới port 8000.";
        } else if (text.includes("DisallowedHost")) {
          message =
            "Lỗi ALLOWED_HOSTS trên backend. Thêm localhost vào DJANGO_ALLOWED_HOSTS.";
        } else if (text) {
          message = `Yêu cầu thất bại (${response.status}): ${text.slice(0, 180)}`;
        }
      }
    } catch {
      if (response.status === 404) {
        message =
          `Không tìm thấy API ${path}. Hãy khởi động lại backend Django và chạy migrate.`;
      }
    }
    throw new Error(message);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return parseJson<T>(response);
}
