import { StatCard } from "@/components/ui/stat-card";
import { formatDate } from "@/lib/utils";
import { requireSessionUser } from "@/lib/auth";
import { getDashboardData } from "@/lib/queries";

export default async function DashboardPage() {
  const user = await requireSessionUser();
  const dashboard = await getDashboardData(user);

  return (
    <div className="page-stack">
      <section className="hero-panel">
        <div>
          <p className="eyebrow">Overview</p>
          <h2>Track vacancies, new hires, and review-required matches without spreadsheets.</h2>
          <p className="lead">
            Replacement suggestions are staged automatically and never finalized silently, so HR
            keeps the last decision on every role movement.
          </p>
        </div>
      </section>

      <section className="metric-grid">
        {dashboard.metrics.map((metric) => (
          <StatCard key={metric.label} {...metric} />
        ))}
      </section>

      <section className="panel">
        <div className="panel-header">
          <div>
            <p className="eyebrow">Recent imports</p>
            <h3>Latest HRIS sync activity</h3>
          </div>
        </div>
        <table className="simple-table">
          <thead>
            <tr>
              <th>File</th>
              <th>Source</th>
              <th>Imported</th>
              <th>Rows</th>
              <th>Success</th>
              <th>Errors</th>
            </tr>
          </thead>
          <tbody>
            {dashboard.recentImports.map((item) => (
              <tr key={item.id}>
                <td>{item.fileName}</td>
                <td>{item.sourceSystem}</td>
                <td>{formatDate(item.importedAt)}</td>
                <td>{item.rowCount}</td>
                <td>{item.successCount}</td>
                <td>{item.errorCount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
