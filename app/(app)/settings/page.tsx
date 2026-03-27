import { redirect } from "next/navigation";

import { Badge } from "@/components/ui/badge";
import { db } from "@/lib/db";
import { requireSessionUser } from "@/lib/auth";

export default async function SettingsPage() {
  const user = await requireSessionUser();

  if (user.role !== "HR_ADMIN") {
    redirect("/");
  }

  const [users, locations] = await Promise.all([
    db.user.findMany({
      orderBy: [{ role: "asc" }, { fullName: "asc" }],
    }),
    db.location.findMany(),
  ]);
  const locationMap = new Map(locations.map((location) => [location.id, `${location.branch}, ${location.state}`]));

  return (
    <div className="page-stack">
      <section className="page-intro">
        <div>
          <p className="eyebrow">Users and roles</p>
          <h2>Role-based access keeps location HR users scoped to their assigned branch.</h2>
        </div>
      </section>

      <section className="panel">
        <table className="simple-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Assigned location</th>
            </tr>
          </thead>
          <tbody>
            {users.map((member) => (
              <tr key={member.id}>
                <td>{member.fullName}</td>
                <td>{member.email}</td>
                <td>
                  <Badge tone={member.role === "HR_ADMIN" ? "success" : "default"}>{member.role}</Badge>
                </td>
                <td>{member.assignedLocation ? locationMap.get(member.assignedLocation) : "All locations"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
