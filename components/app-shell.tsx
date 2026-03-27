import Link from "next/link";
import { MapPinned, Upload, Users, ShieldCheck, ClipboardList, Clock3, LayoutGrid } from "lucide-react";

import { APP_NAME } from "@/lib/constants";

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutGrid },
  { href: "/employees", label: "Employees", icon: Users },
  { href: "/vacancies", label: "Vacancies", icon: MapPinned },
  { href: "/replacements", label: "Replacements", icon: ClipboardList },
  { href: "/audit", label: "Audit", icon: Clock3 },
  { href: "/import", label: "Import", icon: Upload },
  { href: "/settings", label: "Users", icon: ShieldCheck },
];

export function AppShell({
  children,
  user,
}: {
  children: React.ReactNode;
  user: {
    fullName: string;
    role: string;
    assignedLocation: string | null;
  };
}) {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">A</span>
          <div>
            <strong>{APP_NAME}</strong>
            <p>Replacement staging for distributed funeral home teams</p>
          </div>
        </div>

        <nav className="nav-list">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href} className="nav-item">
                <Icon size={18} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <p className="eyebrow">Signed in</p>
          <strong>{user.fullName}</strong>
          <p>{user.role === "HR_ADMIN" ? "HR Admin" : "Location HR"}</p>
          <p>{user.assignedLocation ?? "All locations"}</p>
        </div>
      </aside>

      <main className="main-shell">{children}</main>
    </div>
  );
}
