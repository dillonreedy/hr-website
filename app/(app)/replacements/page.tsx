import { ReplacementsGrid } from "@/components/grids/replacements-grid";
import { requireSessionUser } from "@/lib/auth";
import { getReplacements } from "@/lib/queries";

export default async function ReplacementsPage() {
  const user = await requireSessionUser();
  const replacements = await getReplacements(user);

  return (
    <div className="page-stack">
      <section className="page-intro">
        <div>
          <p className="eyebrow">Replacements</p>
          <h2>Review proposed replacement pairs and confirm or clear them explicitly.</h2>
        </div>
      </section>

      <ReplacementsGrid
        exportFileName="replacements-export.csv"
        rows={replacements.map((replacement) => ({
          id: replacement.id,
          branch: replacement.location.branch,
          state: replacement.location.state,
          jobTitle: replacement.previousJobTitle,
          vacatedEmployee: replacement.vacatedEmployee?.fullName ?? null,
          matchedEmployee: replacement.matchedReplacementEmployee?.fullName ?? null,
          vacancyOpenedAt: replacement.vacancyOpenedAt,
          vacancyClosedAt: replacement.vacancyClosedAt,
          replacementStatus: replacement.replacementStatus,
          reviewReason: replacement.reviewReason,
          notes: replacement.notes,
        }))}
      />
    </div>
  );
}
