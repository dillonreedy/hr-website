import {
  AuditActionType,
  EmploymentStatus,
  PositionStatus,
  ReplacementStatus,
  UserRole,
} from "@prisma/client";

import { db } from "../lib/db";

async function main() {
  await db.auditLog.deleteMany();
  await db.importBatch.deleteMany();
  await db.replacementEvent.deleteMany();
  await db.employee.deleteMany();
  await db.position.deleteMany();
  await db.user.deleteMany();
  await db.location.deleteMany();

  const locations = await Promise.all([
    db.location.create({
      data: {
        code: "TX-HOUSTON-LEGACY",
        name: "Houston Memorial",
        city: "Houston",
        state: "TX",
        branch: "Legacy Chapel",
        region: "South",
      },
    }),
    db.location.create({
      data: {
        code: "TX-DALLAS-SERENITY",
        name: "Dallas Serenity",
        city: "Dallas",
        state: "TX",
        branch: "Serenity Funeral Home",
        region: "South",
      },
    }),
    db.location.create({
      data: {
        code: "FL-ORLANDO-HARBOR",
        name: "Orlando Harbor",
        city: "Orlando",
        state: "FL",
        branch: "Harbor Remembrance",
        region: "Southeast",
      },
    }),
    db.location.create({
      data: {
        code: "IL-CHICAGO-EVERGREEN",
        name: "Chicago Evergreen",
        city: "Chicago",
        state: "IL",
        branch: "Evergreen Heritage",
        region: "Midwest",
      },
    }),
  ]);

  const [houston, dallas, orlando, chicago] = locations;

  await db.user.createMany({
    data: [
      {
        email: "maria.santos@aftercare.local",
        fullName: "Maria Santos",
        role: UserRole.HR_ADMIN,
      },
      {
        email: "caleb.reed@aftercare.local",
        fullName: "Caleb Reed",
        role: UserRole.LOCATION_HR,
        assignedLocation: houston.id,
      },
      {
        email: "noelle.ross@aftercare.local",
        fullName: "Noelle Ross",
        role: UserRole.LOCATION_HR,
        assignedLocation: chicago.id,
      },
    ],
  });

  const positions = await Promise.all([
    db.position.create({
      data: {
        positionCode: "HOU-DIR-001",
        locationId: houston.id,
        jobTitle: "Funeral Director",
        department: "Operations",
        manager: "Regional Director",
        status: PositionStatus.VACANT,
      },
    }),
    db.position.create({
      data: {
        positionCode: "HOU-ATT-001",
        locationId: houston.id,
        jobTitle: "Funeral Attendant",
        department: "Operations",
        manager: "Funeral Director",
        status: PositionStatus.FILLED,
      },
    }),
    db.position.create({
      data: {
        positionCode: "DAL-COUN-001",
        locationId: dallas.id,
        jobTitle: "Family Service Counselor",
        department: "Sales",
        manager: "Market Sales Director",
        status: PositionStatus.FILLED,
      },
    }),
    db.position.create({
      data: {
        positionCode: "CHI-EMB-001",
        locationId: chicago.id,
        jobTitle: "Embalmer",
        department: "Care Center",
        manager: "Care Center Manager",
        status: PositionStatus.VACANT,
      },
    }),
    db.position.create({
      data: {
        positionCode: "ORL-ADMIN-001",
        locationId: orlando.id,
        jobTitle: "Administrative Assistant",
        department: "Administration",
        manager: "General Manager",
        status: PositionStatus.FILLED,
      },
    }),
  ]);

  const [houstonDirector, houstonAttendant, dallasCounselor, chicagoEmbalmer, orlandoAdmin] = positions;

  const employees = await Promise.all([
    db.employee.create({
      data: {
        employeeId: "E1001",
        fullName: "Jordan Ellis",
        locationId: houston.id,
        state: "TX",
        branch: houston.branch,
        jobTitle: "Funeral Director",
        department: "Operations",
        manager: "Regional Director",
        employmentStatus: EmploymentStatus.TERMINATED,
        startDate: new Date("2022-05-14"),
        terminationDate: new Date("2026-02-18"),
        sourceSystem: "Seed",
        importedAt: new Date("2026-03-01"),
        positionId: houstonDirector.id,
        notes: "Exited after relocation.",
      },
    }),
    db.employee.create({
      data: {
        employeeId: "E1002",
        fullName: "Avery Brooks",
        locationId: houston.id,
        state: "TX",
        branch: houston.branch,
        jobTitle: "Funeral Attendant",
        department: "Operations",
        manager: "Branch Director",
        employmentStatus: EmploymentStatus.ACTIVE,
        startDate: new Date("2025-09-10"),
        sourceSystem: "Seed",
        importedAt: new Date("2026-03-01"),
        positionId: houstonAttendant.id,
        notes: "Cross-trained for removals.",
      },
    }),
    db.employee.create({
      data: {
        employeeId: "E1003",
        fullName: "Riley Monroe",
        locationId: houston.id,
        state: "TX",
        branch: houston.branch,
        jobTitle: "Funeral Director",
        department: "Operations",
        manager: "Regional Director",
        employmentStatus: EmploymentStatus.ACTIVE,
        startDate: new Date("2026-02-24"),
        sourceSystem: "Seed",
        importedAt: new Date("2026-03-01"),
        notes: "Imported as the next director hire.",
      },
    }),
    db.employee.create({
      data: {
        employeeId: "E2001",
        fullName: "Mason Park",
        locationId: dallas.id,
        state: "TX",
        branch: dallas.branch,
        jobTitle: "Family Service Counselor",
        department: "Sales",
        manager: "Market Sales Director",
        employmentStatus: EmploymentStatus.ACTIVE,
        startDate: new Date("2024-11-18"),
        sourceSystem: "Seed",
        importedAt: new Date("2026-03-01"),
        positionId: dallasCounselor.id,
      },
    }),
    db.employee.create({
      data: {
        employeeId: "E3001",
        fullName: "Camila Foster",
        locationId: chicago.id,
        state: "IL",
        branch: chicago.branch,
        jobTitle: "Embalmer",
        department: "Care Center",
        manager: "Care Center Manager",
        employmentStatus: EmploymentStatus.TERMINATED,
        startDate: new Date("2021-08-09"),
        terminationDate: new Date("2026-01-30"),
        sourceSystem: "Seed",
        importedAt: new Date("2026-03-01"),
        positionId: chicagoEmbalmer.id,
        notes: "Vacancy still open.",
      },
    }),
    db.employee.create({
      data: {
        employeeId: "E3002",
        fullName: "Quentin Hale",
        locationId: chicago.id,
        state: "IL",
        branch: chicago.branch,
        jobTitle: "Embalmer Apprentice",
        department: "Care Center",
        manager: "Care Center Manager",
        employmentStatus: EmploymentStatus.ACTIVE,
        startDate: new Date("2026-02-10"),
        sourceSystem: "Seed",
        importedAt: new Date("2026-03-01"),
        notes: "Needs HR review before converting to replacement.",
      },
    }),
    db.employee.create({
      data: {
        employeeId: "E4001",
        fullName: "Nora Bennett",
        locationId: orlando.id,
        state: "FL",
        branch: orlando.branch,
        jobTitle: "Administrative Assistant",
        department: "Administration",
        manager: "General Manager",
        employmentStatus: EmploymentStatus.ACTIVE,
        startDate: new Date("2023-07-17"),
        sourceSystem: "Seed",
        importedAt: new Date("2026-03-01"),
        positionId: orlandoAdmin.id,
      },
    }),
  ]);

  await db.replacementEvent.create({
    data: {
      positionId: houstonDirector.id,
      locationId: houston.id,
      vacatedEmployeeId: employees[0].id,
      matchedReplacementEmployeeId: employees[2].id,
      previousJobTitle: "Funeral Director",
      replacementStatus: ReplacementStatus.PROPOSED,
      vacancyOpenedAt: new Date("2026-02-18"),
      sourceSystem: "Seed",
      notes: "Auto-staged after import.",
    },
  });

  await db.replacementEvent.create({
    data: {
      positionId: chicagoEmbalmer.id,
      locationId: chicago.id,
      vacatedEmployeeId: employees[4].id,
      matchedReplacementEmployeeId: employees[5].id,
      previousJobTitle: "Embalmer",
      replacementStatus: ReplacementStatus.REVIEW_NEEDED,
      vacancyOpenedAt: new Date("2026-01-30"),
      sourceSystem: "Seed",
      reviewReason: "job title changed",
      notes: "Internal apprentice requires review.",
    },
  });

  await db.importBatch.create({
    data: {
      sourceSystem: "Seed",
      fileName: "initial-seed.csv",
      importedById: (await db.user.findFirstOrThrow({ where: { role: UserRole.HR_ADMIN } })).id,
      rowCount: employees.length,
      successCount: employees.length,
      errorCount: 0,
      notes: "Initial demo load",
    },
  });

  const admin = await db.user.findFirstOrThrow({ where: { role: UserRole.HR_ADMIN } });
  await db.auditLog.createMany({
    data: [
      {
        actionType: AuditActionType.IMPORT_COMPLETED,
        entityType: "ImportBatch",
        entityId: "seed-import",
        summary: "Initial seed workforce imported.",
        userId: admin.id,
      },
      {
        actionType: AuditActionType.REPLACEMENT_PROPOSED,
        entityType: "ReplacementEvent",
        entityId: "seed-houston-director",
        locationId: houston.id,
        summary: "Riley Monroe staged for the Houston Funeral Director opening.",
        userId: admin.id,
      },
      {
        actionType: AuditActionType.RECORD_EDITED,
        entityType: "ReplacementEvent",
        entityId: "seed-chicago-embalmer",
        locationId: chicago.id,
        summary: "Chicago Embalmer replacement flagged for review after title mismatch.",
        userId: admin.id,
      },
    ],
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
