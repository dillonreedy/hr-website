import { redirect } from "next/navigation";

import { logout } from "@/app/actions";
import { AppShell } from "@/components/app-shell";
import { requireSessionUser } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireSessionUser();
  const location = user.assignedLocation
    ? await db.location.findUnique({ where: { id: user.assignedLocation } })
    : null;

  if (user.role !== "HR_ADMIN" && !location) {
    redirect("/login");
  }

  return (
    <AppShell
      user={{
        fullName: user.fullName,
        role: user.role,
        assignedLocation: location ? `${location.branch}, ${location.state}` : null,
      }}
    >
      <header className="topbar">
        <div>
          <p className="eyebrow">Internal HR workspace</p>
          <h1>Position replacement tracking</h1>
        </div>
        <form action={logout}>
          <button className="secondary-button" type="submit">
            Sign out
          </button>
        </form>
      </header>
      {children}
    </AppShell>
  );
}
