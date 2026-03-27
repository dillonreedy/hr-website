import { AuditGrid } from "@/components/grids/audit-grid";
import { requireSessionUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { getAuditLogs } from "@/lib/queries";

export default async function AuditPage() {
  const user = await requireSessionUser();
  const logs = await getAuditLogs(user);
  const locations = await db.location.findMany();
  const locationMap = new Map(locations.map((location) => [location.id, `${location.branch}, ${location.state}`]));

  return (
    <div className="page-stack">
      <section className="page-intro">
        <div>
          <p className="eyebrow">Audit history</p>
          <h2>Every import, edit, vacancy, and match decision remains visible to HR.</h2>
        </div>
      </section>

      <AuditGrid
        rows={logs.map((log) => ({
          id: log.id,
          createdAt: log.createdAt,
          user: log.user?.fullName ?? "System",
          actionType: log.actionType,
          entityType: log.entityType,
          entityId: log.entityId,
          location: log.locationId ? locationMap.get(log.locationId) ?? "Unknown" : "Global",
          summary: log.summary,
        }))}
      />
    </div>
  );
}
