import { clsx } from "clsx";
import { format } from "date-fns";

export function cn(...values: Array<string | false | null | undefined>) {
  return clsx(values);
}

export function formatDate(value?: string | Date | null) {
  if (!value) {
    return "—";
  }

  return format(new Date(value), "MMM d, yyyy");
}

export function serializeDate(value?: string | Date | null) {
  if (!value) {
    return null;
  }

  return new Date(value).toISOString();
}
