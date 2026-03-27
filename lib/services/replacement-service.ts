import {
  AuditActionType,
  EmploymentStatus,
  PositionStatus,
  ReplacementStatus,
  type Employee,
  type Prisma,
} from "@prisma/client";

import { createAuditLog } from "@/lib/audit";
import { db } from "@/lib/db";
import { determineReplacementReviewReason, matchHireToVacancy } from "@/lib/matching/engine";

type Actor = {
  userId?: string | null;
  sourceSystem?: string | null;
};

async function ensurePositionForEmployee(employee: Employee, tx: Prisma.TransactionClient) {
  if (employee.positionId) {
    return tx.position.findUniqueOrThrow({
      where: { id: employee.positionId },
    });
  }

  const existingVacantPosition = await tx.position.findFirst({
    where: {
      locationId: employee.locationId,
      jobTitle: employee.jobTitle,
      status: PositionStatus.VACANT,
    },
    orderBy: {
      updatedAt: "asc",
    },
  });

  if (existingVacantPosition) {
    return existingVacantPosition;
  }

  return tx.position.create({
    data: {
      positionCode: `${employee.locationId}-${employee.jobTitle.replace(/\s+/g, "-").toUpperCase()}-${Date.now()}`,
      locationId: employee.locationId,
      jobTitle: employee.jobTitle,
      department: employee.department,
      manager: employee.manager,
      status: PositionStatus.REVIEW_NEEDED,
    },
  });
}

export async function handleTermination(employee: Employee, actor: Actor, tx: Prisma.TransactionClient = db) {
  const position = await ensurePositionForEmployee(employee, tx);
  const vacancyOpenedAt = employee.terminationDate ?? new Date();

  await tx.position.update({
    where: { id: position.id },
    data: {
      status: PositionStatus.VACANT,
    },
  });

  const event = await tx.replacementEvent.create({
    data: {
      positionId: position.id,
      locationId: employee.locationId,
      vacatedEmployeeId: employee.id,
      previousJobTitle: employee.jobTitle,
      replacementStatus: ReplacementStatus.OPEN,
      vacancyOpenedAt,
      sourceSystem: actor.sourceSystem ?? employee.sourceSystem,
      notes: employee.notes,
    },
  });

  await createAuditLog({
    actionType: AuditActionType.EMPLOYEE_TERMINATED,
    entityType: "Employee",
    entityId: employee.id,
    locationId: employee.locationId,
    summary: `${employee.fullName} was marked terminated and the position was opened for replacement.`,
    afterState: {
      employeeStatus: EmploymentStatus.TERMINATED,
      replacementEventId: event.id,
    },
    userId: actor.userId,
  });

  return event;
}

export async function proposeReplacementForHire(employee: Employee, actor: Actor, tx: Prisma.TransactionClient = db) {
  const openVacancies = await tx.replacementEvent.findMany({
    where: {
      replacementStatus: {
        in: [ReplacementStatus.OPEN, ReplacementStatus.UNMATCHED],
      },
      vacancyClosedAt: null,
    },
  });

  const decision = matchHireToVacancy(employee, openVacancies);

  if (!decision) {
    return null;
  }

  const vacancy = await tx.replacementEvent.findUniqueOrThrow({
    where: { id: decision.vacancyId },
    include: {
      position: true,
      vacatedEmployee: true,
    },
  });

  const reviewReason = vacancy.vacatedEmployee
    ? determineReplacementReviewReason(
        {
          jobTitle: vacancy.vacatedEmployee.jobTitle,
          locationId: vacancy.vacatedEmployee.locationId,
        },
        {
          jobTitle: employee.jobTitle,
          locationId: employee.locationId,
        },
      )
    : undefined;

  const replacementStatus = reviewReason ? ReplacementStatus.REVIEW_NEEDED : ReplacementStatus.PROPOSED;

  const updated = await tx.replacementEvent.update({
    where: { id: vacancy.id },
    data: {
      matchedReplacementEmployeeId: employee.id,
      replacementStatus,
      reviewReason: reviewReason ?? null,
      sourceSystem: actor.sourceSystem ?? employee.sourceSystem,
    },
  });

  await tx.position.update({
    where: { id: vacancy.positionId },
    data: {
      status: reviewReason ? PositionStatus.REVIEW_NEEDED : PositionStatus.FILLED,
    },
  });

  await tx.employee.update({
    where: { id: employee.id },
    data: {
      positionId: vacancy.positionId,
    },
  });

  await createAuditLog({
    actionType: AuditActionType.REPLACEMENT_PROPOSED,
    entityType: "ReplacementEvent",
    entityId: vacancy.id,
    locationId: employee.locationId,
    summary: `${employee.fullName} was suggested as the next replacement for ${vacancy.previousJobTitle}.`,
    beforeState: {
      replacementStatus: vacancy.replacementStatus,
      matchedReplacementEmployeeId: vacancy.matchedReplacementEmployeeId,
    },
    afterState: {
      replacementStatus: updated.replacementStatus,
      matchedReplacementEmployeeId: employee.id,
      reviewReason,
    },
    userId: actor.userId,
  });

  return updated;
}
