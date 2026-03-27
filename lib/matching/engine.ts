import { ReplacementStatus, type Employee, type ReplacementEvent } from "@prisma/client";

type Vacancy = Pick<
  ReplacementEvent,
  "id" | "locationId" | "previousJobTitle" | "replacementStatus" | "vacancyOpenedAt" | "matchedReplacementEmployeeId"
>;

type Hire = Pick<Employee, "id" | "jobTitle" | "locationId" | "startDate" | "rehireDate">;

export type MatchDecision = {
  vacancyId: string;
  status: ReplacementStatus;
  reason?: string;
};

export function matchHireToVacancy(hire: Hire, vacancies: Vacancy[]): MatchDecision | null {
  const effectiveStartDate = hire.rehireDate ?? hire.startDate;

  if (!effectiveStartDate) {
    return null;
  }

  const candidates = vacancies
    .filter((vacancy) => vacancy.locationId === hire.locationId)
    .filter((vacancy) => vacancy.previousJobTitle === hire.jobTitle)
    .filter((vacancy) => vacancy.replacementStatus === ReplacementStatus.OPEN || vacancy.replacementStatus === ReplacementStatus.UNMATCHED)
    .filter((vacancy) => new Date(vacancy.vacancyOpenedAt) <= new Date(effectiveStartDate))
    .sort((a, b) => new Date(a.vacancyOpenedAt).getTime() - new Date(b.vacancyOpenedAt).getTime());

  if (candidates.length === 0) {
    return null;
  }

  const selected = candidates[0];
  return {
    vacancyId: selected.id,
    status: ReplacementStatus.PROPOSED,
  };
}

export function determineReplacementReviewReason(previous: {
  jobTitle: string;
  locationId: string;
}, next: {
  jobTitle: string;
  locationId: string;
}) {
  const reasons: string[] = [];

  if (previous.jobTitle !== next.jobTitle) {
    reasons.push("job title changed");
  }

  if (previous.locationId !== next.locationId) {
    reasons.push("location transferred");
  }

  return reasons.length > 0 ? reasons.join(", ") : undefined;
}
