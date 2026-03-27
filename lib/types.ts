export type EditableEntity = "employee" | "replacement";

export type GridTab = "employees" | "vacancies" | "replacements" | "audit";

export type DashboardMetric = {
  label: string;
  value: number;
  tone?: "default" | "warning" | "success" | "danger";
};

export type CsvImportResult = {
  fileName: string;
  rowCount: number;
  successCount: number;
  errorCount: number;
  errors: Array<{
    rowNumber: number;
    message: string;
  }>;
};
