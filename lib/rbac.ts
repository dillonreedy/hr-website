import type { User } from "@prisma/client";

export function getScopedWhere(user: User) {
  if (user.role === "HR_ADMIN") {
    return {};
  }

  return {
    locationId: user.assignedLocation ?? "__no_location__",
  };
}

export function assertLocationAccess(user: User, locationId?: string | null) {
  if (user.role === "HR_ADMIN") {
    return;
  }

  if (!locationId || user.assignedLocation !== locationId) {
    throw new Error("You do not have access to modify this location.");
  }
}
