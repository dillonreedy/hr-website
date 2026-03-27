import { ReplacementStatus } from "@prisma/client";
import { describe, expect, it } from "vitest";

import { matchHireToVacancy } from "@/lib/matching/engine";

describe("matchHireToVacancy", () => {
  it("matches the earliest open vacancy for the same title and location", () => {
    const decision = matchHireToVacancy(
      {
        id: "employee-1",
        jobTitle: "Funeral Director",
        locationId: "houston",
        startDate: new Date("2026-03-01"),
        rehireDate: null,
      },
      [
        {
          id: "vacancy-2",
          locationId: "houston",
          previousJobTitle: "Funeral Director",
          replacementStatus: ReplacementStatus.OPEN,
          vacancyOpenedAt: new Date("2026-02-11"),
          matchedReplacementEmployeeId: null,
        },
        {
          id: "vacancy-1",
          locationId: "houston",
          previousJobTitle: "Funeral Director",
          replacementStatus: ReplacementStatus.OPEN,
          vacancyOpenedAt: new Date("2026-01-09"),
          matchedReplacementEmployeeId: null,
        },
      ],
    );

    expect(decision).toEqual({
      vacancyId: "vacancy-1",
      status: ReplacementStatus.PROPOSED,
    });
  });

  it("does not match when the new hire starts before the vacancy opens", () => {
    const decision = matchHireToVacancy(
      {
        id: "employee-1",
        jobTitle: "Funeral Director",
        locationId: "houston",
        startDate: new Date("2026-01-10"),
        rehireDate: null,
      },
      [
        {
          id: "vacancy-1",
          locationId: "houston",
          previousJobTitle: "Funeral Director",
          replacementStatus: ReplacementStatus.OPEN,
          vacancyOpenedAt: new Date("2026-01-12"),
          matchedReplacementEmployeeId: null,
        },
      ],
    );

    expect(decision).toBeNull();
  });
});
