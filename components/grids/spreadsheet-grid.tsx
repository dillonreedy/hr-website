"use client";

import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type ColumnSizingState,
  type PaginationState,
  type SortingState,
} from "@tanstack/react-table";
import { Download } from "lucide-react";
import { startTransition, useDeferredValue, useMemo, useState } from "react";

type SpreadsheetGridProps<TData> = {
  data: TData[];
  columns: ColumnDef<TData, unknown>[];
  searchPlaceholder?: string;
  exportFileName: string;
};

function exportRowsToCsv<TData>(rows: TData[], fileName: string) {
  if (rows.length === 0) {
    return;
  }

  const headers = Object.keys(rows[0] as Record<string, unknown>);
  const lines = rows.map((row) =>
    headers
      .map((header) => {
        const value = (row as Record<string, unknown>)[header];
        const safe = value == null ? "" : String(value).replace(/"/g, '""');
        return `"${safe}"`;
      })
      .join(","),
  );

  const csv = [headers.join(","), ...lines].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", fileName);
  link.click();
  URL.revokeObjectURL(url);
}

export function SpreadsheetGrid<TData>({
  data,
  columns,
  searchPlaceholder = "Search records",
  exportFileName,
}: SpreadsheetGridProps<TData>) {
  const [globalFilter, setGlobalFilter] = useState("");
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnSizing, setColumnSizing] = useState<ColumnSizingState>({});
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 12,
  });
  const deferredFilter = useDeferredValue(globalFilter);

  const table = useReactTable({
    data,
    columns,
    state: {
      globalFilter: deferredFilter,
      sorting,
      pagination,
      columnSizing,
    },
    onSortingChange: setSorting,
    onPaginationChange: setPagination,
    onColumnSizingChange: setColumnSizing,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    columnResizeMode: "onChange",
    globalFilterFn: (row, _columnId, filterValue) =>
      JSON.stringify(row.original).toLowerCase().includes(String(filterValue).toLowerCase()),
  });

  const visibleRows = useMemo(() => table.getFilteredRowModel().rows.map((row) => row.original), [table]);

  return (
    <section className="panel">
      <div className="panel-header panel-toolbar">
        <div>
          <p className="eyebrow">Spreadsheet view</p>
          <h3>Filter, sort, edit, and export</h3>
        </div>
        <div className="toolbar-actions">
          <input
            aria-label="Search grid"
            className="search-input"
            placeholder={searchPlaceholder}
            value={globalFilter}
            onChange={(event) => {
              const nextValue = event.target.value;
              startTransition(() => {
                setGlobalFilter(nextValue);
              });
            }}
          />
          <button
            className="secondary-button"
            type="button"
            onClick={() => exportRowsToCsv(visibleRows, exportFileName)}
          >
            <Download size={16} />
            Export CSV
          </button>
        </div>
      </div>

      <div className="grid-frame">
        <table className="data-grid">
          <thead>
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <th key={header.id} style={{ width: header.getSize(), position: "relative" }}>
                    {header.isPlaceholder ? null : (
                      <>
                        <button
                          className="header-button"
                          type="button"
                          onClick={header.column.getToggleSortingHandler()}
                        >
                          {flexRender(header.column.columnDef.header, header.getContext())}
                        </button>
                        <div
                          aria-hidden="true"
                          className="column-resizer"
                          onDoubleClick={() => header.column.resetSize()}
                          onMouseDown={header.getResizeHandler()}
                          onTouchStart={header.getResizeHandler()}
                        />
                      </>
                    )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row) => (
              <tr key={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="pagination-row">
        <span>
          Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount() || 1}
        </span>
        <div className="toolbar-actions">
          <button
            className="secondary-button"
            type="button"
            disabled={!table.getCanPreviousPage()}
            onClick={() => table.previousPage()}
          >
            Previous
          </button>
          <button
            className="secondary-button"
            type="button"
            disabled={!table.getCanNextPage()}
            onClick={() => table.nextPage()}
          >
            Next
          </button>
        </div>
      </div>
    </section>
  );
}
