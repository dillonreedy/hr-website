import { ReplacementStatus, type User } from "@prisma/client";

import { db } from "@/lib/db";
import { getScopedWhere } from "@/lib/rbac";

export async function getDashboardData(user: User) {
  const locationScope = getScopedWhere(user);

  const [employees, openVacancies, matchedReplacements, reviewNeeded, unmatchedHires, recentImports] = await Promise.all([
    db.employee.count({ where: locationScope }),
    db.replacementEvent.count({
      where: {
        ...locationScope,
        replacementStatus: {
          in: [ReplacementStatus.OPEN, ReplacementStatus.UNMATCHED],
        },
      },
    }),
    db.replacementEvent.count({
      where: {
        ...locationScope,
        replacementStatus: {
          in: [ReplacementStatus.PROPOSED, ReplacementStatus.CONFIRMED],
        },
      },
    }),
    db.replacementEvent.count({
      where: {
        ...locationScope,
        replacementStatus: ReplacementStatus.REVIEW_NEEDED,
      },
    }),
    db.employee.count({
      where: {
        ...locationScope,
        employmentStatus: "ACTIVE",
        positionId: null,
      },
    }),
    db.importBatch.findMany({
      orderBy: { importedAt: "desc" },
      take: 5,
    }),
  ]);

  return {
    metrics: [
      { label: "Total employees", value: employees },
      { label: "Open vacancies", value: openVacancies, tone: "warning" as const },
      { label: "Matched replacements", value: matchedReplacements, tone: "success" as const },
      { label: "Review needed", value: reviewNeeded, tone: "danger" as const },
      { label: "Unmatched new hires", value: unmatchedHires, tone: "warning" as const },
    ],
    recentImports,
  };
}

export async function getEmployees(user: User) {
  return db.employee.findMany({
    where: getScopedWhere(user),
    include: {
      location: true,
      position: true,
    },
    orderBy: [{ updatedAt: "desc" }],
  });
}

export async function getVacancies(user: User) {
  return db.replacementEvent.findMany({
    where: {
      ...getScopedWhere(user),
      replacementStatus: {
        in: [ReplacementStatus.OPEN, ReplacementStatus.UNMATCHED, ReplacementStatus.REVIEW_NEEDED],
      },
    },
    include: {
      location: true,
      position: true,
      vacatedEmployee: true,
      matchedReplacementEmployee: true,
    },
    orderBy: [{ vacancyOpenedAt: "asc" }],
  });
}

export async function getReplacements(user: User) {
  return db.replacementEvent.findMany({
    where: getScopedWhere(user),
    include: {
      location: true,
      position: true,
      vacatedEmployee: true,
      matchedReplacementEmployee: true,
    },
    orderBy: [{ updatedAt: "desc" }],
  });
}

export async function getAuditLogs(user: User) {
  return db.auditLog.findMany({
    where: user.role === "HR_ADMIN" ? undefined : { locationId: user.assignedLocation ?? "__no_location__" },
    include: {
      user: true,
    },
    orderBy: { createdAt: "desc" },
    take: 300,
  });
}

export async function getSettingsData() {
  return db.user.findMany({
    orderBy: [{ role: "asc" }, { fullName: "asc" }],
  });
}
