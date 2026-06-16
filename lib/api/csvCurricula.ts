import type { CurriculumSubjectPayload } from "@/lib/api/curricula.types";

export const CURRICULA_CONTENT_TEMPLATE_FILE = "/import-templates/curricula_content.csv";
export const CURRICULA_CONTENT_TEMPLATE_NAME = "curricula_content.csv";

const ALL_CURRICULA_CSV_COLUMNS = new Set([
  "tt",
  "hoc_ky",
  "ten_hoc_phan",
  "ky_hieu",
  "subject_id",
  "so_tin_chi",
  "prior_study_ids",
  "corequisite_ids",
  "strict_prerequisite_ids",
]);

const REQUIRED_COLUMNS = new Set(["tt", "hoc_ky", "ten_hoc_phan", "subject_id", "so_tin_chi"]);

export interface CsvParseResult {
  subjects: CurriculumSubjectPayload[];
  errors: string[];
}

export function normalizeCurriculaCsvHeader(header: string): string | null {
  const raw = header.replace(/^\ufeff/, "").trim().toLowerCase();
  if (!raw) return null;

  if (ALL_CURRICULA_CSV_COLUMNS.has(raw)) return raw;

  if (raw === "tt" || raw.startsWith("tt ")) return "tt";
  if (raw.includes("học kỳ") || raw.startsWith("hoc_ky")) return "hoc_ky";
  if (raw.includes("tên học phần") || raw.includes("ten hoc phan")) return "ten_hoc_phan";
  if (raw.includes("ký hiệu") || raw.includes("ky hieu")) return "ky_hieu";
  if (raw.includes("mã hp") || raw.startsWith("ma hp")) return "subject_id";
  if (raw.includes("số tín chỉ") || raw.includes("so tin chi")) return "so_tin_chi";
  if (raw.includes("học trước") || raw.includes("can hoc truoc")) return "prior_study_ids";
  if (raw.includes("song hành") || raw.includes("corequisite")) return "corequisite_ids";
  if (raw.includes("tiên quyết") || raw.includes("tien quyet")) return "strict_prerequisite_ids";

  return null;
}

export async function fetchCurriculaContentTemplate(): Promise<string> {
  const response = await fetch(CURRICULA_CONTENT_TEMPLATE_FILE);
  if (!response.ok) {
    throw new Error("Không thể tải file template.");
  }
  return response.text();
}

export function downloadCurriculaContentTemplate() {
  const link = document.createElement("a");
  link.href = CURRICULA_CONTENT_TEMPLATE_FILE;
  link.download = CURRICULA_CONTENT_TEMPLATE_NAME;
  link.click();
}

function stripBom(text: string): string {
  return text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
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

export function validateCurriculaCsvHeaders(headers: string[]): string[] {
  const normalized = headers
    .map((cell) => normalizeCurriculaCsvHeader(cell))
    .filter((cell): cell is string => Boolean(cell));
  const headerSet = new Set(normalized);
  const issues: string[] = [];

  if (normalized.length === 0) {
    return ["File CSV thiếu dòng header hoặc header không đúng định dạng."];
  }

  for (const column of REQUIRED_COLUMNS) {
    if (!headerSet.has(column)) {
      issues.push(`Thiếu cột bắt buộc: ${column}.`);
    }
  }

  const unknownHeaders = headers.filter(
    (header) => header.trim() && !normalizeCurriculaCsvHeader(header),
  );
  if (unknownHeaders.length > 0) {
    issues.push(
      `${unknownHeaders.length} cột header không nhận dạng được. Kiểm tra file theo template ${CURRICULA_CONTENT_TEMPLATE_NAME} hoặc file DUT gốc.`,
    );
  }

  return issues;
}

function validateRow(row: Record<string, string>, rowNumber: number): string[] {
  const issues: string[] = [];
  const sortOrder = row.tt?.trim();
  const semesterNumber = row.hoc_ky?.trim();
  const subjectName = row.ten_hoc_phan?.trim();
  const subjectCode = row.subject_id?.trim();
  const credits = row.so_tin_chi?.trim();

  if (!sortOrder || !/^\d+$/.test(sortOrder)) {
    issues.push(`Dòng ${rowNumber}: tt phải là số nguyên dương.`);
  }
  if (!semesterNumber || !/^\d+$/.test(semesterNumber) || Number(semesterNumber) <= 0) {
    issues.push(`Dòng ${rowNumber}: hoc_ky phải là số nguyên dương.`);
  }
  if (!subjectName) issues.push(`Dòng ${rowNumber}: thiếu ten_hoc_phan.`);
  if (!subjectCode) issues.push(`Dòng ${rowNumber}: thiếu subject_id.`);
  if (credits === "" || Number.isNaN(Number(credits)) || Number(credits) < 0) {
    issues.push(`Dòng ${rowNumber}: so_tin_chi phải là số >= 0.`);
  }

  return issues;
}

function rowToSubject(row: Record<string, string>): CurriculumSubjectPayload {
  const payload: CurriculumSubjectPayload = {
    sort_order: Number(row.tt.trim()),
    semester_number: Number(row.hoc_ky.trim()),
    subject_name: row.ten_hoc_phan.trim(),
    subject_code: row.subject_id.trim(),
    credits: row.so_tin_chi.trim(),
  };

  const symbol = row.ky_hieu?.trim();
  if (symbol) payload.symbol = symbol;

  const prior = row.prior_study_ids?.trim();
  if (prior) payload.prior_study_ids = prior;

  const coreq = row.corequisite_ids?.trim();
  if (coreq) payload.corequisite_ids = coreq;

  const strict = row.strict_prerequisite_ids?.trim();
  if (strict) payload.strict_prerequisite_ids = strict;

  return payload;
}

export function validateAndParseCurriculaContentCsv(text: string): CsvParseResult {
  const lines = stripBom(text)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    return { subjects: [], errors: ["File CSV trống."] };
  }

  const rawHeader = parseCsvLine(lines[0]);
  const header = rawHeader.map((cell) => normalizeCurriculaCsvHeader(cell) ?? "");
  const headerIssues = validateCurriculaCsvHeaders(rawHeader);

  if (headerIssues.length > 0) {
    return {
      subjects: [],
      errors: [
        `File CSV không đúng định dạng danh sách học phần CTĐT (${CURRICULA_CONTENT_TEMPLATE_NAME} hoặc file DUT gốc).`,
        ...headerIssues,
      ],
    };
  }

  const dataLines = lines.slice(1);
  if (dataLines.length === 0) {
    return { subjects: [], errors: ["File CSV không có dòng dữ liệu học phần."] };
  }

  const rowIssues: string[] = [];
  const subjects: CurriculumSubjectPayload[] = [];
  const seenCodes = new Set<string>();

  dataLines.forEach((line, index) => {
    const rowNumber = index + 2;
    const cells = parseCsvLine(line);
    const row: Record<string, string> = {};
    header.forEach((key, cellIndex) => {
      if (key) row[key] = cells[cellIndex] ?? "";
    });

    const issues = validateRow(row, rowNumber);
    if (issues.length > 0) {
      rowIssues.push(...issues);
      return;
    }

    const code = row.subject_id.trim().toLowerCase();
    if (seenCodes.has(code)) {
      rowIssues.push(`Dòng ${rowNumber}: subject_id "${row.subject_id}" bị trùng trong file.`);
      return;
    }
    seenCodes.add(code);

    subjects.push(rowToSubject(row));
  });

  if (rowIssues.length > 0) {
    const maxShown = 12;
    const shown = rowIssues.slice(0, maxShown);
    const suffix =
      rowIssues.length > maxShown
        ? [`... và ${rowIssues.length - maxShown} lỗi khác.`]
        : [];
    return {
      subjects: [],
      errors: ["Dữ liệu CSV có lỗi:", ...shown, ...suffix],
    };
  }

  return { subjects, errors: [] };
}

/** @deprecated Use validateAndParseCurriculaContentCsv */
export const validateAndParseCurriculumCsv = validateAndParseCurriculaContentCsv;
