export const SESSION_COOKIE = "hr_local_session";

export const APP_NAME = "Aftercare Workforce Tracker";

export const SAFE_IMPORT_FIELDS = [
  "employeeId",
  "fullName",
  "location",
  "state",
  "branch",
  "jobTitle",
  "department",
  "manager",
  "employmentStatus",
  "terminationDate",
  "rehireDate",
  "startDate",
  "notes",
] as const;
