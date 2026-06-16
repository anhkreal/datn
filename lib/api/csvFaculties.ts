import type { FacultyFormPayload } from "@/lib/api/faculties.types";

export const FACULTY_TEMPLATE_FILE = "/import-templates/faculties.csv";
export const FACULTY_TEMPLATE_NAME = "faculties.csv";

const FACULTY_CSV_COLUMNS = new Set([
  "faculty_code",
  "faculty_name",
  "description",
  "is_active",
]);

const REQUIRED_COLUMNS = new Set(["faculty_code", "faculty_name"]);

export interface CsvParseResult {
  faculties: FacultyFormPayload[];
  errors: string[];
}

export async function fetchFacultyTemplate(): Promise<string> {
  const response = await fetch(FACULTY_TEMPLATE_FILE);
  if (!response.ok) {
    throw new Error("Không thể tải file template.");
  }
  return response.text();
}

export function downloadFacultyTemplate() {
  const link = document.createElement("a");
  link.href = FACULTY_TEMPLATE_FILE;
  link.download = FACULTY_TEMPLATE_NAME;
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

export function validateFacultyCsvHeaders(headers: string[]): string[] {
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
    if (!FACULTY_CSV_COLUMNS.has(column)) {
      issues.push(`Cột không hợp lệ: ${column}.`);
    }
  }

  for (const column of FACULTY_CSV_COLUMNS) {
    if (!headerSet.has(column)) {
      issues.push(`Thiếu cột theo template ${FACULTY_TEMPLATE_NAME}: ${column}.`);
    }
  }

  return issues;
}

function validateRow(row: Record<string, string>, rowNumber: number): string[] {
  const issues: string[] = [];
  const code = row.faculty_code?.trim();
  const name = row.faculty_name?.trim();
  const isActive = row.is_active?.trim();

  if (!code) issues.push(`Dòng ${rowNumber}: thiếu faculty_code.`);
  if (!name) issues.push(`Dòng ${rowNumber}: thiếu faculty_name.`);

  if (isActive && parseBool(isActive, true) === null) {
    issues.push(`Dòng ${rowNumber}: is_active phải là TRUE hoặc FALSE.`);
  }

  return issues;
}

function rowToFaculty(row: Record<string, string>): FacultyFormPayload {
  const isActive = parseBool(row.is_active, true);
  return {
    code: row.faculty_code.trim(),
    name: row.faculty_name.trim(),
    description: row.description?.trim() || undefined,
    is_active: isActive ?? true,
  };
}

export function validateAndParseFacultiesCsv(text: string): CsvParseResult {
  const lines = stripBom(text)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    return { faculties: [], errors: ["File CSV trống."] };
  }

  const header = parseCsvLine(lines[0]).map((cell) => normalizeHeaderKey(cell));
  const headerIssues = validateFacultyCsvHeaders(header);

  if (headerIssues.length > 0) {
    return {
      faculties: [],
      errors: [
        `File CSV không đúng định dạng template ${FACULTY_TEMPLATE_NAME}.`,
        ...headerIssues,
      ],
    };
  }

  const dataLines = lines.slice(1);
  if (dataLines.length === 0) {
    return { faculties: [], errors: ["File CSV không có dòng dữ liệu."] };
  }

  const rowIssues: string[] = [];
  const faculties: FacultyFormPayload[] = [];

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

    faculties.push(rowToFaculty(row));
  });

  if (rowIssues.length > 0) {
    const maxShown = 12;
    const shown = rowIssues.slice(0, maxShown);
    const suffix =
      rowIssues.length > maxShown
        ? [`... và ${rowIssues.length - maxShown} lỗi khác.`]
        : [];
    return {
      faculties: [],
      errors: ["Dữ liệu CSV có lỗi:", ...shown, ...suffix],
    };
  }

  return { faculties, errors: [] };
}
