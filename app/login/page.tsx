import { loginAsUser } from "@/app/actions";
import { db } from "@/lib/db";

export default async function LoginPage() {
  const users = await db.user.findMany({
    orderBy: [{ role: "asc" }, { fullName: "asc" }],
  });

  const locations = await db.location.findMany();
  const locationMap = new Map(locations.map((location) => [location.id, location]));

  return (
    <main className="login-page">
      <section className="login-panel">
        <p className="eyebrow">Local demo access</p>
        <h1>Aftercare Workforce Tracker</h1>
        <p className="lead">
          Use a seeded HR profile to test vacancy detection, replacement staging, audit history,
          and location-scoped access without exposing sensitive payroll data.
        </p>

        <div className="login-grid">
          {users.map((user) => {
            const assigned = user.assignedLocation ? locationMap.get(user.assignedLocation) : null;
            return (
              <form key={user.id} action={loginAsUser} className="login-card">
                <input type="hidden" name="userId" value={user.id} />
                <p className="eyebrow">{user.role === "HR_ADMIN" ? "HR Admin" : "Location HR"}</p>
                <strong>{user.fullName}</strong>
                <span>{user.email}</span>
                <span>{assigned ? `${assigned.branch}, ${assigned.state}` : "All locations"}</span>
                <button type="submit">Continue as this user</button>
              </form>
            );
          })}
        </div>
      </section>
    </main>
  );
}
