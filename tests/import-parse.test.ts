import { describe, expect, it } from "vitest";

import { parseEmployeeCsv } from "@/lib/import/parse";

describe("parseEmployeeCsv", () => {
  it("parses a safe employee csv", () => {
    const csv = `employeeId,fullName,location,state,branch,jobTitle,department,manager,employmentStatus,terminationDate,rehireDate,startDate,notes
E1001,Jordan Ellis,Houston Memorial,TX,Legacy Chapel,Funeral Director,Operations,Regional Director,ACTIVE,,,2026-02-24,Imported cleanly`;

    const result = parseEmployeeCsv(csv, "Unit Test");

    expect(result.errors).toHaveLength(0);
    expect(result.rows).toHaveLength(1);
    expect(result.rows[0]?.employeeId).toBe("E1001");
  });

  it("rejects unsupported sensitive columns", () => {
    const csv = `employeeId,fullName,location,state,branch,jobTitle,department,employmentStatus,ssn
E1001,Jordan Ellis,Houston Memorial,TX,Legacy Chapel,Funeral Director,Operations,ACTIVE,111-11-1111`;

    const result = parseEmployeeCsv(csv, "Unit Test");

    expect(result.errors[0]?.message).toContain("Unsupported columns");
  });
});
