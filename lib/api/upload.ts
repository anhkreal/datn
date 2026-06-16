import { formatApiError, resolveUploadApiBase } from "@/lib/api/http";
import {
  clearAuthSession,
  getAccessToken,
  getRefreshToken,
} from "@/lib/auth/storage";

type UploadOptions = {
  onProgress?: (percent: number) => void;
  method?: "POST" | "PATCH";
};

async function refreshAccessTokenForUpload(baseUrl: string): Promise<boolean> {
  const refresh = getRefreshToken();
  if (!refresh) {
    clearAuthSession();
    return false;
  }

  try {
    const response = await fetch(`${baseUrl}/api/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh }),
    });
    if (!response.ok) {
      clearAuthSession();
      return false;
    }
    const data = (await response.json()) as { access: string };
    localStorage.setItem("lms_access_token", data.access);
    document.cookie = `lms_access_token=${encodeURIComponent(data.access)}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax`;
    return true;
  } catch {
    clearAuthSession();
    return false;
  }
}

function xhrUpload<T>(
  url: string,
  formData: FormData,
  accessToken: string | null,
  onProgress?: (percent: number) => void,
  method: "POST" | "PATCH" = "POST",
): Promise<T> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(method, url);
    xhr.timeout = 0;

    if (accessToken) {
      xhr.setRequestHeader("Authorization", `Bearer ${accessToken}`);
    }

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };

    xhr.onload = () => {
      if (xhr.status === 401) {
        reject(new Error("401"));
        return;
      }

      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          resolve(JSON.parse(xhr.responseText) as T);
        } catch {
          reject(new Error("Phản hồi upload không hợp lệ."));
        }
        return;
      }

      let message = "Không thể tải lên tệp.";
      try {
        message = formatApiError(JSON.parse(xhr.responseText) as unknown);
      } catch {
        if (xhr.status === 413) {
          message = "Tệp quá lớn so với giới hạn máy chủ.";
        } else if (xhr.status === 0) {
          message = "Kết nối upload bị gián đoạn. Hãy thử lại.";
        }
      }
      reject(new Error(message));
    };

    xhr.onerror = () => {
      reject(new Error("Không kết nối được máy chủ upload. Hãy chạy Django ở port 8000."));
    };

    xhr.ontimeout = () => {
      reject(new Error("Upload quá thời gian chờ. Hãy thử lại hoặc nén video nhỏ hơn."));
    };

    xhr.send(formData);
  });
}

export async function apiUpload<T>(
  path: string,
  formData: FormData,
  options: UploadOptions = {},
  retry = true,
): Promise<T> {
  const baseUrl = resolveUploadApiBase();
  const url = `${baseUrl}${path}`;
  const accessToken = getAccessToken();

  try {
    return await xhrUpload<T>(url, formData, accessToken, options.onProgress, options.method);
  } catch (error) {
    if (retry && getRefreshToken() && error instanceof Error && error.message === "401") {
      const refreshed = await refreshAccessTokenForUpload(baseUrl);
      if (refreshed) {
        return apiUpload<T>(path, formData, options, false);
      }
    }
    throw error instanceof Error ? error : new Error("Upload thất bại.");
  }
}

export const DEFAULT_MAX_VIDEO_BYTES = 1024 * 1024 * 1024;
export const DEFAULT_MAX_DOCUMENT_BYTES = 50 * 1024 * 1024;

export function validateUploadFileSize(
  file: File,
  materialType: "video" | "document",
  limits?: { videoBytes?: number; documentBytes?: number },
): void {
  const maxBytes =
    materialType === "video"
      ? (limits?.videoBytes ?? DEFAULT_MAX_VIDEO_BYTES)
      : (limits?.documentBytes ?? DEFAULT_MAX_DOCUMENT_BYTES);

  if (file.size > maxBytes) {
    const maxMb = Math.round(maxBytes / (1024 * 1024));
    throw new Error(
      materialType === "video"
        ? `Video vượt quá ${maxMb}MB. Hãy nén hoặc cắt ngắn file trước khi tải lên.`
        : `Tài liệu vượt quá ${maxMb}MB.`,
    );
  }
}
