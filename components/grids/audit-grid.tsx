"use client";

import { type ColumnDef } from "@tanstack/react-table";
import { useMemo } from "react";

import { SpreadsheetGrid } from "@/components/grids/spreadsheet-grid";
import { formatDate } from "@/lib/utils";

type AuditRow = {
  id: string;
  createdAt: string | Date;
  user: string;
  actionType: string;
  entityType: string;
  entityId: string;
  location: string;
  summary: string;
};

export function AuditGrid({ rows }: { rows: AuditRow[] }) {
  const columns = useMemo<ColumnDef<AuditRow>[]>(
    () => [
      {
        accessorKey: "createdAt",
        header: "Timestamp",
        cell: ({ row }) => formatDate(row.original.createdAt),
      },
      { accessorKey: "user", header: "User" },
      { accessorKey: "actionType", header: "Action" },
      { accessorKey: "entityType", header: "Entity" },
      { accessorKey: "entityId", header: "Record ID" },
      { accessorKey: "location", header: "Location" },
      { accessorKey: "summary", header: "Summary" },
    ],
    [],
  );

  return <SpreadsheetGrid data={rows} columns={columns} searchPlaceholder="Search audit history" exportFileName="audit-history.csv" />;
}
