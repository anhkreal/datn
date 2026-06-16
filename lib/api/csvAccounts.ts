import type { AccountStatus, UserFormPayload, UserRole } from "@/lib/api/users.types";

export type AccountImportRole = Extract<UserRole, "student" | "lecturer">;

/** Đồng bộ với lms/import-templates/ — phục vụ qua frontend/public/import-templates */
export const ACCOUNT_TEMPLATE_FILES: Record<AccountImportRole, string> = {
  student: "/import-templates/student_accounts.csv",
  lecturer: "/import-templates/lecturer_accounts.csv",
};

export const ACCOUNT_TEMPLATE_NAMES: Record<AccountImportRole, string> = {
  student: "student_accounts.csv",
  lecturer: "lecturer_accounts.csv",
};

const STUDENT_CSV_COLUMNS = new Set([
  "username",
  "password",
  "email",
  "full_name",
  "status",
  "avatar_url",
  "user_code",
  "faculty_code",
  "major_code",
  "cohort_year",
  "phone",
  "date_of_birth",
  "class_name",
  "career_goal",
  "framework_code",
]);

const LECTURER_CSV_COLUMNS = new Set([
  "username",
  "password",
  "email",
  "full_name",
  "user_code",
  "faculty_code",
  "major_code",
  "academic_title",
  "phone",
  "status",
]);

const STUDENT_ONLY_COLUMNS = new Set([
  "avatar_url",
  "cohort_year",
  "date_of_birth",
  "class_name",
  "career_goal",
  "framework_code",
]);

const LECTURER_ONLY_COLUMNS = new Set(["academic_title"]);

const REQUIRED_COLUMNS = new Set(["username", "email", "full_name", "user_code"]);

const DEFAULT_PASSWORD = "Dut@2026";
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export interface CsvParseResult {
  accounts: UserFormPayload[];
  errors: string[];
}

export class CsvFormatError extends Error {
  readonly issues: string[];

  constructor(issues: string[]) {
    super(issues.join("\n"));
    this.name = "CsvFormatError";
    this.issues = issues;
  }
}

export async function fetchAccountTemplate(role: AccountImportRole): Promise<string> {
  const response = await fetch(ACCOUNT_TEMPLATE_FILES[role]);
  if (!response.ok) {
    throw new Error("Không thể tải file template.");
  }
  return response.text();
}

export function downloadAccountTemplate(role: AccountImportRole) {
  const link = document.createElement("a");
  link.href = ACCOUNT_TEMPLATE_FILES[role];
  link.download = ACCOUNT_TEMPLATE_NAMES[role];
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

function expectedColumns(role: AccountImportRole): Set<string> {
  return role === "student" ? STUDENT_CSV_COLUMNS : LECTURER_CSV_COLUMNS;
}

function templateLabel(role: AccountImportRole): string {
  return ACCOUNT_TEMPLATE_NAMES[role];
}

export function validateCsvHeaders(headers: string[], role: AccountImportRole): string[] {
  const normalized = headers.map((cell) => normalizeHeaderKey(cell)).filter(Boolean);
  const headerSet = new Set(normalized);
  const issues: string[] = [];
  const expected = expectedColumns(role);
  const templateName = templateLabel(role);

  if (normalized.length === 0) {
    return ["File CSV thiếu dòng header."];
  }

  if (role === "student") {
    for (const column of LECTURER_ONLY_COLUMNS) {
      if (headerSet.has(column)) {
        issues.push(
          `File có cột dành cho giảng viên (${column}). Vui lòng dùng template ${templateName}.`,
        );
      }
    }
  } else {
    for (const column of STUDENT_ONLY_COLUMNS) {
      if (headerSet.has(column)) {
        issues.push(
          `File có cột dành cho sinh viên (${column}). Vui lòng dùng template ${templateName}.`,
        );
      }
    }
  }

  for (const column of REQUIRED_COLUMNS) {
    if (!headerSet.has(column)) {
      issues.push(`Thiếu cột bắt buộc: ${column}.`);
    }
  }

  for (const column of headerSet) {
    if (!expected.has(column)) {
      issues.push(`Cột không hợp lệ: ${column}.`);
    }
  }

  for (const column of expected) {
    if (!headerSet.has(column)) {
      issues.push(`Thiếu cột theo template ${templateName}: ${column}.`);
    }
  }

  return issues;
}

function validateRow(
  row: Record<string, string>,
  rowNumber: number,
  role: AccountImportRole,
): string[] {
  const issues: string[] = [];
  const username = row.username?.trim();
  const email = row.email?.trim();
  const full_name = row.full_name?.trim();
  const user_code = row.user_code?.trim();
  const status = row.status?.trim();
  const dateOfBirth = row.date_of_birth?.trim();
  const cohortYear = row.cohort_year?.trim();

  if (!username) issues.push(`Dòng ${rowNumber}: thiếu username.`);
  if (!email) {
    issues.push(`Dòng ${rowNumber}: thiếu email.`);
  } else if (!EMAIL_PATTERN.test(email)) {
    issues.push(`Dòng ${rowNumber}: email không hợp lệ.`);
  }
  if (!full_name) issues.push(`Dòng ${rowNumber}: thiếu full_name.`);
  if (!user_code) issues.push(`Dòng ${rowNumber}: thiếu user_code.`);

  if (status && status !== "active" && status !== "locked") {
    issues.push(`Dòng ${rowNumber}: status phải là "active" hoặc "locked".`);
  }

  if (dateOfBirth) {
    if (!DATE_PATTERN.test(dateOfBirth) || Number.isNaN(Date.parse(dateOfBirth))) {
      issues.push(`Dòng ${rowNumber}: date_of_birth phải theo định dạng YYYY-MM-DD.`);
    }
  }

  if (role === "student" && cohortYear && (!/^\d{4}$/.test(cohortYear) || Number(cohortYear) < 1900)) {
    issues.push(`Dòng ${rowNumber}: cohort_year phải là năm 4 chữ số (vd: 2022).`);
  }

  return issues;
}

function rowToAccount(
  row: Record<string, string>,
  role: AccountImportRole,
): UserFormPayload {
  const username = row.username.trim();
  const email = row.email.trim();
  const full_name = row.full_name.trim();
  const status = (row.status?.trim() || "active") as AccountStatus;

  return {
    username,
    email,
    full_name,
    password: row.password?.trim() || DEFAULT_PASSWORD,
    role,
    status,
    avatar_url: row.avatar_url?.trim() || undefined,
    profile: {
      user_code: row.user_code?.trim() || username,
      faculty_code: row.faculty_code?.trim() || null,
      major_code: row.major_code?.trim() || null,
      cohort_year: row.cohort_year?.trim() || null,
      phone: row.phone?.trim() || null,
      date_of_birth: row.date_of_birth?.trim() || null,
      class_name: row.class_name?.trim() || null,
      academic_title: row.academic_title?.trim() || null,
      career_goal: row.career_goal?.trim() || null,
      framework_code: row.framework_code?.trim() || null,
    },
  };
}

export function validateAndParseAccountsCsv(
  text: string,
  role: AccountImportRole,
): CsvParseResult {
  const lines = stripBom(text)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    return { accounts: [], errors: ["File CSV trống."] };
  }

  const rawHeader = parseCsvLine(lines[0]);
  const header = rawHeader.map((cell) => normalizeHeaderKey(cell));
  const headerIssues = validateCsvHeaders(header, role);

  if (headerIssues.length > 0) {
    return {
      accounts: [],
      errors: [
        `File CSV không đúng định dạng template ${templateLabel(role)}.`,
        ...headerIssues,
      ],
    };
  }

  const dataLines = lines.slice(1);
  if (dataLines.length === 0) {
    return { accounts: [], errors: ["File CSV không có dòng dữ liệu."] };
  }

  const rowIssues: string[] = [];
  const accounts: UserFormPayload[] = [];

  dataLines.forEach((line, index) => {
    const rowNumber = index + 2;
    const cells = parseCsvLine(line);
    const row: Record<string, string> = {};
    header.forEach((key, cellIndex) => {
      row[key] = cells[cellIndex] ?? "";
    });

    const issues = validateRow(row, rowNumber, role);
    if (issues.length > 0) {
      rowIssues.push(...issues);
      return;
    }

    accounts.push(rowToAccount(row, role));
  });

  if (rowIssues.length > 0) {
    const maxShown = 12;
    const shown = rowIssues.slice(0, maxShown);
    const suffix =
      rowIssues.length > maxShown
        ? [`... và ${rowIssues.length - maxShown} lỗi khác.`]
        : [];
    return {
      accounts: [],
      errors: ["Dữ liệu CSV có lỗi:", ...shown, ...suffix],
    };
  }

  return { accounts, errors: [] };
}

/** @deprecated Dùng validateAndParseAccountsCsv */
export function parseAccountsCsv(
  text: string,
  defaultRole: AccountImportRole,
): UserFormPayload[] {
  return validateAndParseAccountsCsv(text, defaultRole).accounts;
}
