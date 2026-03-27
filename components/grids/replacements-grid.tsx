"use client";

import { ReplacementStatus } from "@prisma/client";
import { type ColumnDef } from "@tanstack/react-table";
import { startTransition, useMemo, useState } from "react";

import { updateReplacement } from "@/app/actions";
import { SpreadsheetGrid } from "@/components/grids/spreadsheet-grid";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";

type ReplacementRow = {
  id: string;
  branch: string;
  state: string;
  jobTitle: string;
  vacatedEmployee: string | null;
  matchedEmployee: string | null;
  vacancyOpenedAt: string | Date;
  vacancyClosedAt: string | Date | null;
  replacementStatus: ReplacementStatus;
  reviewReason: string | null;
  notes: string | null;
};

function ReplacementStatusEditor({
  replacementEventId,
  value,
}: {
  replacementEventId: string;
  value: ReplacementStatus;
}) {
  const [status, setStatus] = useState(value);

  return (
    <select
      className="inline-select"
      value={status}
      onChange={(event) => {
        const next = event.target.value as ReplacementStatus;
        setStatus(next);
        startTransition(async () => {
          await updateReplacement({
            replacementEventId,
            status: next,
          });
        });
      }}
    >
      {Object.values(ReplacementStatus).map((option) => (
        <option key={option} value={option}>
          {option}
        </option>
      ))}
    </select>
  );
}

export function ReplacementsGrid({
  rows,
  exportFileName,
}: {
  rows: ReplacementRow[];
  exportFileName: string;
}) {
  const columns = useMemo<ColumnDef<ReplacementRow>[]>(
    () => [
      { accessorKey: "branch", header: "Branch" },
      { accessorKey: "state", header: "State" },
      { accessorKey: "jobTitle", header: "Job title" },
      { accessorKey: "vacatedEmployee", header: "Terminated employee" },
      { accessorKey: "matchedEmployee", header: "Suggested replacement" },
      {
        accessorKey: "replacementStatus",
        header: "Status",
        cell: ({ row }) => (
          <div className="status-cell">
            <Badge
              tone={
                row.original.replacementStatus === ReplacementStatus.CONFIRMED
                  ? "success"
                  : row.original.replacementStatus === ReplacementStatus.REVIEW_NEEDED
                    ? "danger"
                    : row.original.replacementStatus === ReplacementStatus.OPEN
                      ? "warning"
                      : "default"
              }
            >
              {row.original.replacementStatus}
            </Badge>
            <ReplacementStatusEditor replacementEventId={row.original.id} value={row.original.replacementStatus} />
          </div>
        ),
      },
      {
        accessorKey: "vacancyOpenedAt",
        header: "Opened",
        cell: ({ row }) => formatDate(row.original.vacancyOpenedAt),
      },
      {
        accessorKey: "vacancyClosedAt",
        header: "Closed",
        cell: ({ row }) => formatDate(row.original.vacancyClosedAt),
      },
      { accessorKey: "reviewReason", header: "Review reason" },
      { accessorKey: "notes", header: "Notes" },
    ],
    [],
  );

  return <SpreadsheetGrid data={rows} columns={columns} searchPlaceholder="Search replacements" exportFileName={exportFileName} />;
}
