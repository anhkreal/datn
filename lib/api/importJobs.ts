import { apiFetch } from "@/lib/api/http";
import { getAccessToken, getRefreshToken, clearAuthSession } from "@/lib/auth/storage";
import type {
  CreateImportJobParams,
  ImportJob,
  ImportJobListParams,
  ImportJobListResponse,
  ImportTypeOption,
} from "@/lib/api/importJobs.types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "";

function buildQuery(params: ImportJobListParams): string {
  const search = new URLSearchParams();
  if (params.data_type) search.set("data_type", params.data_type);
  if (params.page) search.set("page", String(params.page));
  if (params.page_size) search.set("page_size", String(params.page_size));
  const query = search.toString();
  return query ? `?${query}` : "";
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
    document.cookie = `lms_access_token=${encodeURIComponent(data.access)}; path=/; max-age=${604800}; SameSite=Lax`;
    return true;
  } catch {
    clearAuthSession();
    return false;
  }
}

function formatApiError(body: unknown): string {
  if (!body || typeof body !== "object") return "Yêu cầu thất bại.";
  const record = body as Record<string, unknown>;
  if (typeof record.detail === "string") {
    const parts = [record.detail];
    if (Array.isArray(record.issues) && record.issues.length > 0) {
      parts.push(...record.issues.map(String));
    }
    return parts.join("\n");
  }
  return "Yêu cầu thất bại.";
}

async function apiUpload<T>(path: string, formData: FormData, retry = true): Promise<T> {
  const headers = new Headers();
  const accessToken = getAccessToken();
  if (accessToken) {
    headers.set("Authorization", `Bearer ${accessToken}`);
  }

  const response = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers,
    body: formData,
  });

  if (response.status === 401 && retry && getRefreshToken()) {
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      return apiUpload<T>(path, formData, false);
    }
  }

  if (!response.ok) {
    let message = "Yêu cầu thất bại.";
    try {
      message = formatApiError(await parseJson<unknown>(response));
    } catch {
      // ignore
    }
    throw new Error(message);
  }

  return parseJson<T>(response);
}

export function fetchImportTypes(): Promise<ImportTypeOption[]> {
  return apiFetch<ImportTypeOption[]>("/api/admin/import-jobs/types");
}

export function fetchImportJobs(
  params: ImportJobListParams = {},
): Promise<ImportJobListResponse> {
  return apiFetch<ImportJobListResponse>(`/api/admin/import-jobs${buildQuery(params)}`);
}

export function createImportJob(params: CreateImportJobParams): Promise<ImportJob> {
  const formData = new FormData();
  formData.append("file", params.file);
  formData.append("data_type", params.data_type);
  if (params.semester_code) {
    formData.append("semester_code", params.semester_code);
  }
  return apiUpload<ImportJob>("/api/admin/import-jobs", formData);
}

export function fetchImportJob(jobId: number): Promise<ImportJob> {
  return apiFetch<ImportJob>(`/api/admin/import-jobs/${jobId}`);
}

export async function pollImportJobUntilDone(
  jobId: number,
  onProgress?: (job: ImportJob) => void,
  intervalMs = 800,
  timeoutMs = 120000,
): Promise<ImportJob> {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    const job = await fetchImportJob(jobId);
    onProgress?.(job);
    if (job.status === "success" || job.status === "failed") {
      return job;
    }
    await new Promise((resolve) => setTimeout(resolve, intervalMs));
  }
  throw new Error("Import quá thời gian chờ. Vui lòng kiểm tra lịch sử import.");
}

export function getImportTemplateUrl(templateFilename: string): string {
  return `/import-templates/${templateFilename}`;
}

export const MAX_IMPORT_FILE_BYTES = 10 * 1024 * 1024;
