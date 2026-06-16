import type { TeachingCourseFormPayload } from "@/lib/api/courseSections.types";

export const TEACHING_COURSE_TEMPLATE_FILE = "/import-templates/teaching_courses.csv";
export const TEACHING_COURSE_TEMPLATE_NAME = "teaching_courses.csv";

const TEACHING_COURSE_CSV_COLUMNS = new Set([
  "subject_id",
  "lecturer_code",
  "title",
  "description",
  "is_published",
]);

const REQUIRED_COLUMNS = new Set(["subject_id", "lecturer_code"]);

export interface CsvParseResult {
  courses: TeachingCourseFormPayload[];
  errors: string[];
}

export async function fetchTeachingCourseTemplate(): Promise<string> {
  const response = await fetch(TEACHING_COURSE_TEMPLATE_FILE);
  if (!response.ok) {
    throw new Error("Không thể tải file template.");
  }
  return response.text();
}

export function downloadTeachingCourseTemplate() {
  const link = document.createElement("a");
  link.href = TEACHING_COURSE_TEMPLATE_FILE;
  link.download = TEACHING_COURSE_TEMPLATE_NAME;
  link.click();
}

function stripBom(text: string): string {
  return text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
}

function normalizeHeaderKey(key: string): string {
  return key.replace(/^\ufeff/, "").trim().toLowerCase();
}

function parseCsvLine(line: string): string[] {
  const cells: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    if (char === '"') {
      inQuotes = !inQuotes;
      continue;
    }
    if (char === "," && !inQuotes) {
      cells.push(current.trim());
      current = "";
      continue;
    }
    current += char;
  }

  cells.push(current.trim());
  return cells;
}

function parseBool(value: string | undefined, defaultValue: boolean): boolean | null {
  if (!value?.trim()) return defaultValue;
  const normalized = value.trim().toLowerCase();
  if (["true", "1", "yes", "y"].includes(normalized)) return true;
  if (["false", "0", "no", "n"].includes(normalized)) return false;
  return null;
}

export function validateTeachingCourseCsvHeaders(headers: string[]): string[] {
  const normalized = headers.map((cell) => normalizeHeaderKey(cell)).filter(Boolean);
  const headerSet = new Set(normalized);
  const issues: string[] = [];

  if (normalized.length === 0) {
    return ["File CSV thiếu dòng header."];
  }

  for (const column of REQUIRED_COLUMNS) {
    if (!headerSet.has(column)) {
      issues.push(`Thiếu cột bắt buộc: ${column}.`);
    }
  }

  for (const column of headerSet) {
    if (!TEACHING_COURSE_CSV_COLUMNS.has(column)) {
      issues.push(`Cột không hợp lệ: ${column}.`);
    }
  }

  for (const column of TEACHING_COURSE_CSV_COLUMNS) {
    if (!headerSet.has(column)) {
      issues.push(`Thiếu cột theo template ${TEACHING_COURSE_TEMPLATE_NAME}: ${column}.`);
    }
  }

  return issues;
}

function validateRow(row: Record<string, string>, rowNumber: number): string[] {
  const issues: string[] = [];
  const subjectId = row.subject_id?.trim();
  const lecturerCode = row.lecturer_code?.trim();
  const isPublished = row.is_published?.trim();

  if (!subjectId) issues.push(`Dòng ${rowNumber}: thiếu subject_id.`);
  if (!lecturerCode) issues.push(`Dòng ${rowNumber}: thiếu lecturer_code.`);

  if (isPublished && parseBool(isPublished, false) === null) {
    issues.push(`Dòng ${rowNumber}: is_published phải là TRUE hoặc FALSE.`);
  }

  return issues;
}

function rowToCourse(row: Record<string, string>): TeachingCourseFormPayload {
  const isPublished = parseBool(row.is_published, false);
  return {
    subject_code: row.subject_id.trim(),
    lecturer_code: row.lecturer_code.trim(),
    title: row.title?.trim() || undefined,
    description: row.description?.trim() || undefined,
    is_published: isPublished ?? false,
  };
}

export function validateAndParseTeachingCoursesCsv(text: string): CsvParseResult {
  const lines = stripBom(text)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    return { courses: [], errors: ["File CSV trống."] };
  }

  const header = parseCsvLine(lines[0]).map((cell) => normalizeHeaderKey(cell));
  const headerIssues = validateTeachingCourseCsvHeaders(header);

  if (headerIssues.length > 0) {
    return {
      courses: [],
      errors: [
        `File CSV không đúng định dạng template ${TEACHING_COURSE_TEMPLATE_NAME}.`,
        ...headerIssues,
      ],
    };
  }

  const dataLines = lines.slice(1);
  if (dataLines.length === 0) {
    return { courses: [], errors: ["File CSV không có dòng dữ liệu."] };
  }

  const rowIssues: string[] = [];
  const courses: TeachingCourseFormPayload[] = [];

  dataLines.forEach((line, index) => {
    const rowNumber = index + 2;
    const cells = parseCsvLine(line);
    const row: Record<string, string> = {};
    header.forEach((key, cellIndex) => {
      row[key] = cells[cellIndex] ?? "";
    });

    const issues = validateRow(row, rowNumber);
    if (issues.length > 0) {
      rowIssues.push(...issues);
      return;
    }

    courses.push(rowToCourse(row));
  });

  if (rowIssues.length > 0) {
    const maxShown = 12;
    const shown = rowIssues.slice(0, maxShown);
    const suffix =
      rowIssues.length > maxShown
        ? [`... và ${rowIssues.length - maxShown} lỗi khác.`]
        : [];
    return {
      courses: [],
      errors: ["Dữ liệu CSV có lỗi:", ...shown, ...suffix],
    };
  }

  return { courses, errors: [] };
}
