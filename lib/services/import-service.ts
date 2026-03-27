import {
  AuditActionType,
  EmploymentStatus,
  ReplacementStatus,
  type Prisma,
  type User,
} from "@prisma/client";

import { createAuditLog } from "@/lib/audit";
import { db } from "@/lib/db";
import { parseEmployeeCsv } from "@/lib/import/parse";
import { handleTermination, proposeReplacementForHire } from "@/lib/services/replacement-service";

type ImportOptions = {
  csv: string;
  fileName: string;
  sourceSystem: string;
  user: User;
};

async function resolveLocation(locationName: string, branch: string, state: string, tx: Prisma.TransactionClient) {
  const existing = await tx.location.findFirst({
    where: {
      name: locationName,
      branch,
      state,
    },
  });

  if (existing) {
    return existing;
  }

  return tx.location.create({
    data: {
      code: `${state}-${branch}`.replace(/\s+/g, "-").toUpperCase(),
      name: locationName,
      city: locationName,
      state,
      branch,
      region: "Imported",
    },
  });
}

export async function importEmployeeCsv(options: ImportOptions) {
  const parsed = parseEmployeeCsv(options.csv, options.sourceSystem);

  if (parsed.errors.some((error) => error.rowNumber === 0)) {
    return {
      fileName: options.fileName,
      rowCount: 0,
      successCount: 0,
      errorCount: parsed.errors.length,
      errors: parsed.errors,
    };
  }

  const outcome = await db.$transaction(async (tx) => {
    let successCount = 0;

    for (const row of parsed.rows) {
      try {
        const location = await resolveLocation(row.location, row.branch, row.state, tx);
        const existing = await tx.employee.findUnique({
          where: {
            employeeId: row.employeeId,
          },
        });

        const employee = await tx.employee.upsert({
          where: {
            employeeId: row.employeeId,
          },
          update: {
            fullName: row.fullName,
            locationId: location.id,
            state: row.state,
            branch: row.branch,
            jobTitle: row.jobTitle,
            department: row.department,
            manager: row.manager,
            employmentStatus: row.employmentStatus,
            terminationDate: row.terminationDate,
            rehireDate: row.rehireDate,
            startDate: row.startDate,
            notes: row.notes,
            sourceSystem: row.sourceSystem,
            importedAt: new Date(),
          },
          create: {
            employeeId: row.employeeId,
            fullName: row.fullName,
            locationId: location.id,
            state: row.state,
            branch: row.branch,
            jobTitle: row.jobTitle,
            department: row.department,
            manager: row.manager,
            employmentStatus: row.employmentStatus,
            terminationDate: row.terminationDate,
            rehireDate: row.rehireDate,
            startDate: row.startDate,
            notes: row.notes,
            sourceSystem: row.sourceSystem,
            importedAt: new Date(),
          },
        });

        await createAuditLog({
          actionType: existing ? AuditActionType.EMPLOYEE_UPDATED : AuditActionType.EMPLOYEE_CREATED,
          entityType: "Employee",
          entityId: employee.id,
          locationId: employee.locationId,
          summary: existing
            ? `${employee.fullName} was refreshed from ${options.sourceSystem}.`
            : `${employee.fullName} was added from ${options.sourceSystem}.`,
          beforeState: existing,
          afterState: employee,
          userId: options.user.id,
        });

        const becameTerminated =
          employee.employmentStatus === EmploymentStatus.TERMINATED &&
          (!existing || existing.employmentStatus !== EmploymentStatus.TERMINATED);

        const becameNewHire =
          employee.employmentStatus === EmploymentStatus.ACTIVE &&
          (!existing || existing.startDate?.toISOString() !== employee.startDate?.toISOString());

        // Out-of-order imports can create stale vacancies. We only open a vacancy when
        // the status transitions into terminated, and we only propose a replacement when
        // the hire is active with a valid start/rehire date after a vacancy exists.
        if (becameTerminated) {
          await handleTermination(employee, {
            userId: options.user.id,
            sourceSystem: options.sourceSystem,
          }, tx);
        }

        if (becameNewHire) {
          await proposeReplacementForHire(employee, {
            userId: options.user.id,
            sourceSystem: options.sourceSystem,
          }, tx);
        }

        successCount += 1;
      } catch (error) {
        parsed.errors.push({
          rowNumber: successCount + parsed.errors.length + 2,
          message: error instanceof Error ? error.message : "Unknown import error",
        });
      }
    }

    const batch = await tx.importBatch.create({
      data: {
        sourceSystem: options.sourceSystem,
        fileName: options.fileName,
        importedById: options.user.id,
        rowCount: parsed.rows.length,
        successCount,
        errorCount: parsed.errors.length,
      },
    });

    await createAuditLog({
      actionType: AuditActionType.IMPORT_COMPLETED,
      entityType: "ImportBatch",
      entityId: batch.id,
      summary: `${options.fileName} imported from ${options.sourceSystem}.`,
      afterState: {
        rowCount: parsed.rows.length,
        successCount,
        errorCount: parsed.errors.length,
      },
      userId: options.user.id,
    });

    return { successCount };
  });

  return {
    fileName: options.fileName,
    rowCount: parsed.rows.length,
    successCount: outcome.successCount,
    errorCount: parsed.errors.length,
    errors: parsed.errors,
  };
}

export async function setReplacementStatus(input: {
  replacementEventId: string;
  status: ReplacementStatus;
  notes?: string;
  user: User;
}) {
  const replacement = await db.replacementEvent.findUniqueOrThrow({
    where: { id: input.replacementEventId },
  });

  const updated = await db.replacementEvent.update({
    where: { id: input.replacementEventId },
    data: {
      replacementStatus: input.status,
      notes: input.notes ?? replacement.notes,
      vacancyClosedAt:
        input.status === ReplacementStatus.CONFIRMED || input.status === ReplacementStatus.CLOSED
          ? new Date()
          : null,
    },
  });

  await createAuditLog({
    actionType:
      input.status === ReplacementStatus.CONFIRMED
        ? AuditActionType.REPLACEMENT_CONFIRMED
        : AuditActionType.RECORD_EDITED,
    entityType: "ReplacementEvent",
    entityId: replacement.id,
    locationId: replacement.locationId,
    summary: `Replacement event moved to ${input.status}.`,
    beforeState: replacement,
    afterState: updated,
    userId: input.user.id,
  });

  return updated;
}
