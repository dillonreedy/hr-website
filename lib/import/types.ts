import { EmploymentStatus } from "@prisma/client";
import { z } from "zod";

export const importRowSchema = z.object({
  employeeId: z.string().min(1),
  fullName: z.string().min(1),
  location: z.string().min(1),
  state: z.string().min(2),
  branch: z.string().min(1),
  jobTitle: z.string().min(1),
  department: z.string().min(1),
  manager: z.string().optional().nullable(),
  employmentStatus: z.nativeEnum(EmploymentStatus),
  terminationDate: z.date().optional().nullable(),
  rehireDate: z.date().optional().nullable(),
  startDate: z.date().optional().nullable(),
  notes: z.string().optional().nullable(),
  sourceSystem: z.string().min(1),
});

export type ImportRow = z.infer<typeof importRowSchema>;
