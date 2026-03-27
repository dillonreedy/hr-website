"use client";

import { useActionState, useEffect, useRef } from "react";

import { importCsvAction } from "@/app/actions";
import type { CsvImportResult } from "@/lib/types";

const initialState: CsvImportResult = {
  fileName: "",
  rowCount: 0,
  successCount: 0,
  errorCount: 0,
  errors: [],
};

export function ImportForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction, pending] = useActionState(importCsvAction, initialState);

  useEffect(() => {
    if (state.successCount > 0) {
      formRef.current?.reset();
    }
  }, [state.successCount]);

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <p className="eyebrow">HRIS import workflow</p>
          <h3>Upload a CSV snapshot and stage replacement suggestions</h3>
        </div>
      </div>

      <form ref={formRef} action={formAction} className="import-form">
        <label className="field">
          <span>Source system</span>
          <input defaultValue="Paycom CSV" name="sourceSystem" />
        </label>
        <label className="field">
          <span>CSV file</span>
          <input accept=".csv" name="file" required type="file" />
        </label>
        <button className="primary-button" disabled={pending} type="submit">
          {pending ? "Importing..." : "Import employee data"}
        </button>
      </form>

      <div className="import-summary">
        <div>
          <strong>{state.fileName || "No file imported yet"}</strong>
          <p>
            Rows: {state.rowCount} | Success: {state.successCount} | Errors: {state.errorCount}
          </p>
        </div>
        {state.errors.length > 0 ? (
          <ul className="error-list">
            {state.errors.map((error) => (
              <li key={`${error.rowNumber}-${error.message}`}>
                Row {error.rowNumber}: {error.message}
              </li>
            ))}
          </ul>
        ) : (
          <p className="helper-text">Supported columns only. Sensitive payroll and identity fields are rejected.</p>
        )}
      </div>
    </section>
  );
}
