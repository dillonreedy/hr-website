import { cn } from "@/lib/utils";

const toneClasses = {
  default: "badge-default",
  success: "badge-success",
  warning: "badge-warning",
  danger: "badge-danger",
  muted: "badge-muted",
};

export function Badge({
  children,
  tone = "default",
}: {
  children: React.ReactNode;
  tone?: keyof typeof toneClasses;
}) {
  return <span className={cn("badge", toneClasses[tone])}>{children}</span>;
}
