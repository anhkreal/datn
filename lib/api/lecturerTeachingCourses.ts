import { apiFetch } from "@/lib/api/http";
import { apiUpload, validateUploadFileSize } from "@/lib/api/upload";
import type {
  LecturerTeachingCourseDetailResponse,
  LecturerTeachingCourseExportParams,
  LecturerTeachingCourseListParams,
  LecturerTeachingCourseListResponse,
} from "@/lib/api/lecturerTeachingCourses.types";

function buildQuery(params: Record<string, string | number | undefined>): string {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") {
      search.set(key, String(value));
    }
  });
  const query = search.toString();
  return query ? `?${query}` : "";
}

export function fetchLecturerTeachingCourses(
  params: LecturerTeachingCourseListParams = {},
): Promise<LecturerTeachingCourseListResponse> {
  return apiFetch<LecturerTeachingCourseListResponse>(
    `/api/lecturer/teaching-courses${buildQuery(params)}`,
  );
}

export function fetchLecturerTeachingCourse(
  courseId: number,
): Promise<LecturerTeachingCourseDetailResponse> {
  return apiFetch<LecturerTeachingCourseDetailResponse>(
    `/api/lecturer/teaching-courses/${courseId}`,
  );
}

export function createLecturerChapter(
  courseId: number,
  payload: { title: string; description?: string; max_questions: number },
): Promise<{ id: number; title: string; sort_order: number; max_questions: number }> {
  return apiFetch(`/api/lecturer/teaching-courses/${courseId}/chapters`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export type MaterialUploadResponse = {
  id: number;
  title: string;
  embedding_job_id?: string | null;
};

export type EmbeddingJobStatus = {
  job_id: string;
  status: "pending" | "running" | "completed" | "failed";
  progress: number;
  message: string;
  error?: string | null;
};

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

export function fetchMaterialEmbeddingJob(jobId: string): Promise<EmbeddingJobStatus> {
  return apiFetch<EmbeddingJobStatus>(
    `/api/lecturer/teaching-courses/materials/embedding-jobs/${jobId}`,
  );
}

async function waitForMaterialEmbedding(
  jobId: string,
  onProgress: (percent: number, label: string) => void,
  startPercent: number,
  spanPercent: number,
): Promise<void> {
  while (true) {
    const job = await fetchMaterialEmbeddingJob(jobId);
    const scaled = startPercent + Math.round((job.progress / 100) * spanPercent);
    onProgress(scaled, job.message);
    if (job.status === "completed") {
      return;
    }
    if (job.status === "failed") {
      throw new Error(job.error ?? job.message ?? "Không thể tạo chỉ mục AI.");
    }
    await sleep(800);
  }
}

export function uploadLecturerChapterMaterial(
  courseId: number,
  chapterId: number,
  file: File,
  materialType?: "pdf" | "docx" | "video",
  options?: { onProgress?: (percent: number, label?: string) => void },
): Promise<MaterialUploadResponse> {
  validateUploadFileSize(file, materialType === "video" ? "video" : "document");

  const formData = new FormData();
  formData.append("file", file);
  if (materialType) {
    formData.append("material_type", materialType);
  }

  const isVideo = materialType === "video";
  const uploadWeight = isVideo ? 100 : 40;

  return apiUpload<MaterialUploadResponse>(
    `/api/lecturer/teaching-courses/${courseId}/chapters/${chapterId}/materials`,
    formData,
    {
      onProgress: (uploadPct) => {
        const scaled = Math.round((uploadPct / 100) * uploadWeight);
        options?.onProgress?.(
          scaled,
          isVideo
            ? `Đang tải video... ${uploadPct}%`
            : `Đang tải tài liệu... ${uploadPct}%`,
        );
      },
    },
  ).then(async (result) => {
    if (result.embedding_job_id) {
      await waitForMaterialEmbedding(
        result.embedding_job_id,
        (percent, label) => options?.onProgress?.(percent, label),
        40,
        60,
      );
    } else if (!isVideo) {
      options?.onProgress?.(100, "Hoàn tất");
    }
    return result;
  });
}

type LecturerChapterQuizResponse = {
  quiz: import("@/lib/api/lecturerTeachingCourses.types").LecturerChapterQuiz;
  imported_count: number;
  bank_question_count: number;
  exam_question_count: number;
  warning: string | null;
};

export function createLecturerChapterQuiz(
  courseId: number,
  chapterId: number,
  payload: {
    title: string;
    duration_minutes: number;
    is_proctored: boolean;
    exam_question_count: number;
    file: File;
  },
  options?: { onProgress?: (percent: number) => void },
): Promise<LecturerChapterQuizResponse> {
  const formData = new FormData();
  formData.append("title", payload.title);
  formData.append("duration_minutes", String(payload.duration_minutes));
  formData.append("is_proctored", payload.is_proctored ? "true" : "false");
  formData.append("exam_question_count", String(payload.exam_question_count));
  formData.append("file", payload.file);
  return apiUpload(
    `/api/lecturer/teaching-courses/${courseId}/chapters/${chapterId}/quiz`,
    formData,
    { onProgress: options?.onProgress },
  );
}

export function updateLecturerChapterQuiz(
  courseId: number,
  chapterId: number,
  payload: {
    title: string;
    duration_minutes: number;
    is_proctored: boolean;
    exam_question_count: number;
    file?: File | null;
  },
  options?: { onProgress?: (percent: number) => void },
): Promise<LecturerChapterQuizResponse> {
  const formData = new FormData();
  formData.append("title", payload.title);
  formData.append("duration_minutes", String(payload.duration_minutes));
  formData.append("is_proctored", payload.is_proctored ? "true" : "false");
  formData.append("exam_question_count", String(payload.exam_question_count));
  if (payload.file) {
    formData.append("file", payload.file);
  }
  return apiUpload(
    `/api/lecturer/teaching-courses/${courseId}/chapters/${chapterId}/quiz`,
    formData,
    {
      onProgress: options?.onProgress,
      method: "PATCH",
    },
  );
}

export function deleteLecturerChapterQuiz(
  courseId: number,
  chapterId: number,
): Promise<void> {
  return apiFetch(`/api/lecturer/teaching-courses/${courseId}/chapters/${chapterId}/quiz`, {
    method: "DELETE",
  });
}

export function deleteLecturerMaterial(itemId: number): Promise<void> {
  return apiFetch(`/api/lecturer/teaching-courses/materials/${itemId}`, {
    method: "DELETE",
  });
}

async function downloadCsv(path: string, filename: string): Promise<void> {
  const { getAccessToken, getRefreshToken, clearAuthSession } = await import("@/lib/auth/storage");
  const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "";

  async function download(retry: boolean): Promise<void> {
    const headers = new Headers();
    const accessToken = getAccessToken();
    if (accessToken) {
      headers.set("Authorization", `Bearer ${accessToken}`);
    }

    const response = await fetch(`${API_BASE}${path}`, { headers });

    if (response.status === 401 && retry && getRefreshToken()) {
      const refreshResponse = await fetch(`${API_BASE}/api/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh: getRefreshToken() }),
      });
      if (refreshResponse.ok) {
        const data = (await refreshResponse.json()) as { access: string };
        localStorage.setItem("lms_access_token", data.access);
        document.cookie = `lms_access_token=${encodeURIComponent(data.access)}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax`;
        return download(false);
      }
      clearAuthSession();
    }

    if (!response.ok) {
      throw new Error("Không thể xuất file CSV.");
    }

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  }

  await download(true);
}

export function exportLecturerTeachingCoursesCsv(
  params: LecturerTeachingCourseExportParams = {},
): Promise<void> {
  const query = buildQuery({
    q: params.q,
    published:
      params.published && params.published !== "all" ? params.published : undefined,
  });
  return downloadCsv(`/api/lecturer/teaching-courses/export${query}`, "hoc-lieu.csv");
}

export function getMaterialDownloadUrl(downloadPath: string): string {
  const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "";
  return `${API_BASE}${downloadPath}`;
}

export async function downloadLecturerMaterial(
  downloadPath: string,
  filename: string,
): Promise<void> {
  const { getAccessToken, getRefreshToken, clearAuthSession } = await import("@/lib/auth/storage");
  const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "";

  async function download(retry: boolean): Promise<void> {
    const headers = new Headers();
    const accessToken = getAccessToken();
    if (accessToken) {
      headers.set("Authorization", `Bearer ${accessToken}`);
    }

    const response = await fetch(`${API_BASE}${downloadPath}`, { headers });

    if (response.status === 401 && retry && getRefreshToken()) {
      const refreshResponse = await fetch(`${API_BASE}/api/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh: getRefreshToken() }),
      });
      if (refreshResponse.ok) {
        const data = (await refreshResponse.json()) as { access: string };
        localStorage.setItem("lms_access_token", data.access);
        document.cookie = `lms_access_token=${encodeURIComponent(data.access)}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax`;
        return download(false);
      }
      clearAuthSession();
    }

    if (!response.ok) {
      throw new Error("Không thể tải xuống học liệu.");
    }

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  }

  await download(true);
}
