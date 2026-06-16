import type { EnrollmentFormPayload, EnrollmentStatus } from "@/lib/api/enrollments.types";

export const ENROLLMENT_TEMPLATE_FILE = "/import-templates/enrollments.csv";
export const ENROLLMENT_TEMPLATE_NAME = "enrollments.csv";

const ENROLLMENT_CSV_COLUMNS = new Set([
  "student_code",
  "section_code",
  "status",
  "enrolled_at",
]);

const REQUIRED_COLUMNS = new Set(["student_code", "section_code"]);

const VALID_STATUSES = new Set<EnrollmentStatus>(["active", "dropped", "completed"]);

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export interface CsvParseResult {
  enrollments: EnrollmentFormPayload[];
  errors: string[];
}

export async function fetchEnrollmentTemplate(): Promise<string> {
  const response = await fetch(ENROLLMENT_TEMPLATE_FILE);
  if (!response.ok) {
    throw new Error("Không thể tải file template.");
  }
  return response.text();
}

export function downloadEnrollmentTemplate() {
  const link = document.createElement("a");
  link.href = ENROLLMENT_TEMPLATE_FILE;
  link.download = ENROLLMENT_TEMPLATE_NAME;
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

export function validateEnrollmentCsvHeaders(headers: string[]): string[] {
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
    if (!ENROLLMENT_CSV_COLUMNS.has(column)) {
      issues.push(`Cột không hợp lệ: ${column}.`);
    }
  }

  for (const column of ENROLLMENT_CSV_COLUMNS) {
    if (!headerSet.has(column)) {
      issues.push(`Thiếu cột theo template ${ENROLLMENT_TEMPLATE_NAME}: ${column}.`);
    }
  }

  return issues;
}

function validateRow(row: Record<string, string>, rowNumber: number): string[] {
  const issues: string[] = [];
  const studentCode = row.student_code?.trim();
  const sectionCode = row.section_code?.trim();
  const status = row.status?.trim();
  const enrolledAt = row.enrolled_at?.trim();

  if (!studentCode) issues.push(`Dòng ${rowNumber}: thiếu student_code.`);
  if (!sectionCode) issues.push(`Dòng ${rowNumber}: thiếu section_code.`);

  if (status && !VALID_STATUSES.has(status as EnrollmentStatus)) {
    issues.push(`Dòng ${rowNumber}: status phải là active, dropped hoặc completed.`);
  }

  if (enrolledAt) {
    if (!DATE_PATTERN.test(enrolledAt)) {
      issues.push(`Dòng ${rowNumber}: enrolled_at phải có định dạng YYYY-MM-DD.`);
    } else {
      const parsed = new Date(`${enrolledAt}T00:00:00`);
      if (Number.isNaN(parsed.getTime())) {
        issues.push(`Dòng ${rowNumber}: enrolled_at không hợp lệ.`);
      }
    }
  }

  return issues;
}

function rowToEnrollment(row: Record<string, string>): EnrollmentFormPayload {
  const payload: EnrollmentFormPayload = {
    student_code: row.student_code.trim(),
    section_code: row.section_code.trim(),
  };

  const status = row.status?.trim();
  if (status) {
    payload.status = status as EnrollmentStatus;
  }

  const enrolledAt = row.enrolled_at?.trim();
  if (enrolledAt) {
    payload.enrolled_at = enrolledAt;
  }

  return payload;
}

export function validateAndParseEnrollmentsCsv(text: string): CsvParseResult {
  const lines = stripBom(text)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    return { enrollments: [], errors: ["File CSV trống."] };
  }

  const header = parseCsvLine(lines[0]).map((cell) => normalizeHeaderKey(cell));
  const headerIssues = validateEnrollmentCsvHeaders(header);

  if (headerIssues.length > 0) {
    return {
      enrollments: [],
      errors: [
        `File CSV không đúng định dạng template ${ENROLLMENT_TEMPLATE_NAME}.`,
        ...headerIssues,
      ],
    };
  }

  const dataLines = lines.slice(1);
  if (dataLines.length === 0) {
    return { enrollments: [], errors: ["File CSV không có dòng dữ liệu."] };
  }

  const rowIssues: string[] = [];
  const enrollments: EnrollmentFormPayload[] = [];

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

    enrollments.push(rowToEnrollment(row));
  });

  if (rowIssues.length > 0) {
    const maxShown = 12;
    const shown = rowIssues.slice(0, maxShown);
    const suffix =
      rowIssues.length > maxShown
        ? [`... và ${rowIssues.length - maxShown} lỗi khác.`]
        : [];
    return {
      enrollments: [],
      errors: ["Dữ liệu CSV có lỗi:", ...shown, ...suffix],
    };
  }

  return { enrollments, errors: [] };
}
