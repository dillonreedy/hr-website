"use client";

import { type ColumnDef } from "@tanstack/react-table";
import { startTransition, useMemo, useState } from "react";

import { updateEmployeeField } from "@/app/actions";
import { SpreadsheetGrid } from "@/components/grids/spreadsheet-grid";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";

type EmployeeRow = {
  id: string;
  employeeId: string;
  fullName: string;
  branch: string;
  state: string;
  jobTitle: string;
  department: string;
  manager: string | null;
  employmentStatus: string;
  startDate: string | Date | null;
  terminationDate: string | Date | null;
  notes: string | null;
  positionCode: string | null;
};

function SaveTextCell({
  employeeId,
  field,
  initialValue,
}: {
  employeeId: string;
  field: "notes" | "manager" | "department";
  initialValue: string | null;
}) {
  const [value, setValue] = useState(initialValue ?? "");
  const [saving, setSaving] = useState(false);

  return (
    <input
      className="inline-input"
      value={value}
      onChange={(event) => setValue(event.target.value)}
      onBlur={() => {
        setSaving(true);
        startTransition(async () => {
          await updateEmployeeField({ employeeId, field, value });
          setSaving(false);
        });
      }}
      data-saving={saving}
    />
  );
}

function StatusCell({
  employeeId,
  value,
}: {
  employeeId: string;
  value: string;
}) {
  const [current, setCurrent] = useState(value);

  return (
    <select
      className="inline-select"
      value={current}
      onChange={(event) => {
        const next = event.target.value;
        setCurrent(next);
        startTransition(async () => {
          await updateEmployeeField({
            employeeId,
            field: "employmentStatus",
            value: next,
          });
        });
      }}
    >
      <option value="ACTIVE">Active</option>
      <option value="TERMINATED">Terminated</option>
      <option value="LEAVE">Leave</option>
    </select>
  );
}

export function EmployeesGrid({ rows }: { rows: EmployeeRow[] }) {
  const columns = useMemo<ColumnDef<EmployeeRow>[]>(
    () => [
      { accessorKey: "employeeId", header: "Employee ID" },
      { accessorKey: "fullName", header: "Employee" },
      { accessorKey: "branch", header: "Branch" },
      { accessorKey: "state", header: "State" },
      { accessorKey: "jobTitle", header: "Job title" },
      {
        accessorKey: "department",
        header: "Department",
        cell: ({ row }) => (
          <SaveTextCell
            employeeId={row.original.id}
            field="department"
            initialValue={row.original.department}
          />
        ),
      },
      {
        accessorKey: "manager",
        header: "Manager",
        cell: ({ row }) => (
          <SaveTextCell employeeId={row.original.id} field="manager" initialValue={row.original.manager} />
        ),
      },
      {
        accessorKey: "employmentStatus",
        header: "Status",
        cell: ({ row }) => (
          <div className="status-cell">
            <Badge
              tone={
                row.original.employmentStatus === "ACTIVE"
                  ? "success"
                  : row.original.employmentStatus === "TERMINATED"
                    ? "danger"
                    : "warning"
              }
            >
              {row.original.employmentStatus}
            </Badge>
            <StatusCell employeeId={row.original.id} value={row.original.employmentStatus} />
          </div>
        ),
      },
      {
        accessorKey: "startDate",
        header: "Start date",
        cell: ({ row }) => formatDate(row.original.startDate),
      },
      {
        accessorKey: "terminationDate",
        header: "Termination date",
        cell: ({ row }) => formatDate(row.original.terminationDate),
      },
      {
        accessorKey: "positionCode",
        header: "Position",
        cell: ({ row }) => row.original.positionCode ?? "Unassigned",
      },
      {
        accessorKey: "notes",
        header: "Notes",
        cell: ({ row }) => (
          <SaveTextCell employeeId={row.original.id} field="notes" initialValue={row.original.notes} />
        ),
      },
    ],
    [],
  );

  return <SpreadsheetGrid data={rows} columns={columns} searchPlaceholder="Search employees" exportFileName="employees-export.csv" />;
}
