import type { CourseSectionFormPayload, CourseSectionStatus } from "@/lib/api/courseSections.types";

export const COURSE_SECTION_TEMPLATE_FILE = "/import-templates/course_sections.csv";
export const COURSE_SECTION_TEMPLATE_NAME = "course_sections.csv";

const COURSE_SECTION_CSV_COLUMNS = new Set([
  "section_code",
  "class_name",
  "subject_id",
  "lecturer_code",
  "semester_code",
  "capacity",
  "status",
  "prior_study_ids",
  "strict_prerequisite_ids",
  "corequisite_ids",
]);

const REQUIRED_COLUMNS = new Set([
  "section_code",
  "subject_id",
  "lecturer_code",
  "semester_code",
]);

const VALID_STATUSES = new Set<CourseSectionStatus>([
  "not_started",
  "in_progress",
  "ended",
  "full",
]);

export interface CsvParseResult {
  sections: CourseSectionFormPayload[];
  errors: string[];
}

export async function fetchCourseSectionTemplate(): Promise<string> {
  const response = await fetch(COURSE_SECTION_TEMPLATE_FILE);
  if (!response.ok) {
    throw new Error("Không thể tải file template.");
  }
  return response.text();
}

export function downloadCourseSectionTemplate() {
  const link = document.createElement("a");
  link.href = COURSE_SECTION_TEMPLATE_FILE;
  link.download = COURSE_SECTION_TEMPLATE_NAME;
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

export function validateCourseSectionCsvHeaders(headers: string[]): string[] {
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
    if (!COURSE_SECTION_CSV_COLUMNS.has(column)) {
      issues.push(`Cột không hợp lệ: ${column}.`);
    }
  }

  for (const column of COURSE_SECTION_CSV_COLUMNS) {
    if (!headerSet.has(column)) {
      issues.push(`Thiếu cột theo template ${COURSE_SECTION_TEMPLATE_NAME}: ${column}.`);
    }
  }

  return issues;
}

function validateRow(row: Record<string, string>, rowNumber: number): string[] {
  const issues: string[] = [];
  const sectionCode = row.section_code?.trim();
  const subjectId = row.subject_id?.trim();
  const lecturerCode = row.lecturer_code?.trim();
  const semesterCode = row.semester_code?.trim();
  const capacity = row.capacity?.trim();
  const status = row.status?.trim();

  if (!sectionCode) issues.push(`Dòng ${rowNumber}: thiếu section_code.`);
  if (!subjectId) issues.push(`Dòng ${rowNumber}: thiếu subject_id.`);
  if (!lecturerCode) issues.push(`Dòng ${rowNumber}: thiếu lecturer_code.`);
  if (!semesterCode) issues.push(`Dòng ${rowNumber}: thiếu semester_code.`);

  if (capacity && (!/^\d+$/.test(capacity) || Number(capacity) <= 0)) {
    issues.push(`Dòng ${rowNumber}: capacity phải là số nguyên dương.`);
  }

  if (status && !VALID_STATUSES.has(status as CourseSectionStatus)) {
    issues.push(
      `Dòng ${rowNumber}: status phải là not_started, in_progress, ended hoặc full.`,
    );
  }

  return issues;
}

function rowToSection(row: Record<string, string>): CourseSectionFormPayload {
  const capacity = row.capacity?.trim();
  const status = row.status?.trim();

  return {
    code: row.section_code.trim(),
    class_name: row.class_name?.trim() || undefined,
    subject_code: row.subject_id.trim(),
    lecturer_code: row.lecturer_code.trim(),
    semester_code: row.semester_code.trim(),
    capacity: capacity ? Number(capacity) : 50,
    status: (status || "not_started") as CourseSectionStatus,
  };
}

export function validateAndParseCourseSectionsCsv(text: string): CsvParseResult {
  const lines = stripBom(text)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    return { sections: [], errors: ["File CSV trống."] };
  }

  const header = parseCsvLine(lines[0]).map((cell) => normalizeHeaderKey(cell));
  const headerIssues = validateCourseSectionCsvHeaders(header);

  if (headerIssues.length > 0) {
    return {
      sections: [],
      errors: [
        `File CSV không đúng định dạng template ${COURSE_SECTION_TEMPLATE_NAME}.`,
        ...headerIssues,
      ],
    };
  }

  const dataLines = lines.slice(1);
  if (dataLines.length === 0) {
    return { sections: [], errors: ["File CSV không có dòng dữ liệu."] };
  }

  const rowIssues: string[] = [];
  const sections: CourseSectionFormPayload[] = [];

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

    sections.push(rowToSection(row));
  });

  if (rowIssues.length > 0) {
    const maxShown = 12;
    const shown = rowIssues.slice(0, maxShown);
    const suffix =
      rowIssues.length > maxShown
        ? [`... và ${rowIssues.length - maxShown} lỗi khác.`]
        : [];
    return {
      sections: [],
      errors: ["Dữ liệu CSV có lỗi:", ...shown, ...suffix],
    };
  }

  return { sections, errors: [] };
}
