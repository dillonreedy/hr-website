import { redirect } from "next/navigation";

import { ImportForm } from "@/app/(app)/import/import-form";
import { requireSessionUser } from "@/lib/auth";

export default async function ImportPage() {
  const user = await requireSessionUser();

  if (user.role !== "HR_ADMIN") {
    redirect("/");
  }

  return (
    <div className="page-stack">
      <section className="page-intro">
        <div>
          <p className="eyebrow">Import</p>
          <h2>Bring in safe HRIS workforce data without duplicating employee records.</h2>
          <p className="lead">
            The import path is intentionally modular so a future API-based HRIS connector can
            replace the CSV upload without rewriting the matching engine.
          </p>
        </div>
      </section>

      <ImportForm />
    </div>
  );
}
