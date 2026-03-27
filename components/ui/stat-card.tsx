import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  tone = "default",
}: {
  label: string;
  value: number;
  tone?: "default" | "warning" | "success" | "danger";
}) {
  return (
    <section className={cn("stat-card", tone !== "default" && `stat-${tone}`)}>
      <span className="eyebrow">{label}</span>
      <strong>{value}</strong>
    </section>
  );
}
