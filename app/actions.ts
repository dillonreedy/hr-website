"use server";

import { AuditActionType, EmploymentStatus, ReplacementStatus } from "@prisma/client";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { createAuditLog } from "@/lib/audit";
import { requireSessionUser } from "@/lib/auth";
import { SESSION_COOKIE } from "@/lib/constants";
import { db } from "@/lib/db";
import { assertLocationAccess } from "@/lib/rbac";
import { handleTermination } from "@/lib/services/replacement-service";
import { importEmployeeCsv, setReplacementStatus } from "@/lib/services/import-service";

export async function loginAsUser(formData: FormData) {
  const userId = String(formData.get("userId") ?? "");
  const user = await db.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    throw new Error("Selected user was not found.");
  }

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, user.id, {
    httpOnly: true,
    sameSite: "lax",
    secure: false,
    path: "/",
  });

  await createAuditLog({
    actionType: AuditActionType.ACCESS_GRANTED,
    entityType: "User",
    entityId: user.id,
    locationId: user.assignedLocation,
    summary: `${user.fullName} signed in locally.`,
    userId: user.id,
  });

  redirect("/");
}

export async function logout() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
  redirect("/login");
}

export async function updateEmployeeField(input: {
  employeeId: string;
  field: "notes" | "manager" | "department" | "employmentStatus";
  value: string;
}) {
  const user = await requireSessionUser();
  const employee = await db.employee.findUniqueOrThrow({
    where: { id: input.employeeId },
  });

  assertLocationAccess(user, employee.locationId);

  const before = { ...employee };
  const updated = await db.employee.update({
    where: { id: input.employeeId },
    data: {
      terminationDate:
        input.field === "employmentStatus" && input.value === EmploymentStatus.TERMINATED
          ? employee.terminationDate ?? new Date()
          : employee.terminationDate,
      [input.field]:
        input.field === "employmentStatus"
          ? (input.value as EmploymentStatus)
          : input.value,
    },
  });

  await createAuditLog({
    actionType: AuditActionType.RECORD_EDITED,
    entityType: "Employee",
    entityId: updated.id,
    locationId: updated.locationId,
    summary: `${updated.fullName} ${input.field} updated manually.`,
    beforeState: before,
    afterState: updated,
    userId: user.id,
  });

  if (
    input.field === "employmentStatus" &&
    input.value === EmploymentStatus.TERMINATED &&
    before.employmentStatus !== EmploymentStatus.TERMINATED
  ) {
    await handleTermination(updated, {
      userId: user.id,
      sourceSystem: updated.sourceSystem,
    });
  }

  revalidatePath("/employees");
  revalidatePath("/");
}

export async function updateReplacement(input: {
  replacementEventId: string;
  status: ReplacementStatus;
  notes?: string;
}) {
  const user = await requireSessionUser();
  const replacement = await db.replacementEvent.findUniqueOrThrow({
    where: { id: input.replacementEventId },
  });

  assertLocationAccess(user, replacement.locationId);

  await setReplacementStatus({
    replacementEventId: input.replacementEventId,
    status: input.status,
    notes: input.notes,
    user,
  });

  revalidatePath("/replacements");
  revalidatePath("/vacancies");
  revalidatePath("/");
}

export async function importCsvAction(_previousState: unknown, formData: FormData) {
  const user = await requireSessionUser();

  if (user.role !== "HR_ADMIN") {
    throw new Error("Only HR Admin can import files.");
  }

  const file = formData.get("file");
  const sourceSystem = String(formData.get("sourceSystem") ?? "CSV Upload");

  if (!(file instanceof File)) {
    throw new Error("A CSV file is required.");
  }

  const csv = await file.text();
  const result = await importEmployeeCsv({
    csv,
    fileName: file.name,
    sourceSystem,
    user,
  });

  revalidatePath("/");
  revalidatePath("/employees");
  revalidatePath("/vacancies");
  revalidatePath("/replacements");
  revalidatePath("/audit");
  revalidatePath("/import");

  return result;
}
