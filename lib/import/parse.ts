import Papa from "papaparse";
import { EmploymentStatus } from "@prisma/client";

import { SAFE_IMPORT_FIELDS } from "@/lib/constants";
import { importRowSchema, type ImportRow } from "@/lib/import/types";

const requiredHeaders = new Set<string>([
  "employeeId",
  "fullName",
  "location",
  "state",
  "branch",
  "jobTitle",
  "department",
  "employmentStatus",
]);

function parseDate(value?: string) {
  if (!value) {
    return null;
  }

  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function normalizeStatus(value?: string) {
  const normalized = (value ?? "").trim().toUpperCase();

  if (normalized === "ACTIVE") {
    return EmploymentStatus.ACTIVE;
  }
  if (normalized === "TERMINATED") {
    return EmploymentStatus.TERMINATED;
  }
  if (normalized === "LEAVE") {
    return EmploymentStatus.LEAVE;
  }

  return undefined;
}

export function parseEmployeeCsv(csv: string, sourceSystem: string) {
  const parsed = Papa.parse<Record<string, string>>(csv, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (header) => header.trim(),
  });

  const headers = parsed.meta.fields ?? [];
  const missingHeaders = [...requiredHeaders].filter((header) => !headers.includes(header));
  const forbiddenHeaders = headers.filter((header) => !SAFE_IMPORT_FIELDS.includes(header as (typeof SAFE_IMPORT_FIELDS)[number]));
  const rows: ImportRow[] = [];
  const errors: Array<{ rowNumber: number; message: string }> = [];

  if (missingHeaders.length > 0) {
    errors.push({
      rowNumber: 0,
      message: `Missing required columns: ${missingHeaders.join(", ")}`,
    });
  }

  if (forbiddenHeaders.length > 0) {
    errors.push({
      rowNumber: 0,
      message: `Unsupported columns present: ${forbiddenHeaders.join(", ")}`,
    });
  }

  parsed.data.forEach((row, index) => {
    const status = normalizeStatus(row.employmentStatus);

    const result = importRowSchema.safeParse({
      employeeId: row.employeeId?.trim(),
      fullName: row.fullName?.trim(),
      location: row.location?.trim(),
      state: row.state?.trim(),
      branch: row.branch?.trim(),
      jobTitle: row.jobTitle?.trim(),
      department: row.department?.trim(),
      manager: row.manager?.trim() || null,
      employmentStatus: status,
      terminationDate: parseDate(row.terminationDate),
      rehireDate: parseDate(row.rehireDate),
      startDate: parseDate(row.startDate),
      notes: row.notes?.trim() || null,
      sourceSystem,
    });

    if (!result.success) {
      errors.push({
        rowNumber: index + 2,
        message: result.error.issues.map((issue) => issue.message).join("; "),
      });
      return;
    }

    rows.push(result.data);
  });

  return {
    rows,
    errors,
  };
}
