import { ReplacementsGrid } from "@/components/grids/replacements-grid";
import { requireSessionUser } from "@/lib/auth";
import { getVacancies } from "@/lib/queries";

export default async function VacanciesPage() {
  const user = await requireSessionUser();
  const vacancies = await getVacancies(user);

  return (
    <div className="page-stack">
      <section className="page-intro">
        <div>
          <p className="eyebrow">Open positions</p>
          <h2>Monitor unmatched and review-required vacancies by location and title.</h2>
        </div>
      </section>

      <ReplacementsGrid
        exportFileName="vacancies-export.csv"
        rows={vacancies.map((vacancy) => ({
          id: vacancy.id,
          branch: vacancy.location.branch,
          state: vacancy.location.state,
          jobTitle: vacancy.previousJobTitle,
          vacatedEmployee: vacancy.vacatedEmployee?.fullName ?? null,
          matchedEmployee: vacancy.matchedReplacementEmployee?.fullName ?? null,
          vacancyOpenedAt: vacancy.vacancyOpenedAt,
          vacancyClosedAt: vacancy.vacancyClosedAt,
          replacementStatus: vacancy.replacementStatus,
          reviewReason: vacancy.reviewReason,
          notes: vacancy.notes,
        }))}
      />
    </div>
  );
}
