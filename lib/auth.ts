import { UserRole } from "@prisma/client";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { SESSION_COOKIE } from "@/lib/constants";
import { db } from "@/lib/db";

export async function getSessionUser() {
  const cookieStore = await cookies();
  const session = cookieStore.get(SESSION_COOKIE)?.value;

  if (!session) {
    return null;
  }

  return db.user.findUnique({
    where: { id: session },
  });
}

export async function requireSessionUser() {
  const user = await getSessionUser();

  if (!user) {
    redirect("/login");
  }

  return user;
}

export function canAccessLocation(role: UserRole, assignedLocation: string | null, locationId: string) {
  if (role === UserRole.HR_ADMIN) {
    return true;
  }

  return assignedLocation === locationId;
}

export async function getLocationScope() {
  const user = await requireSessionUser();

  return {
    user,
    locationFilter:
      user.role === UserRole.HR_ADMIN
        ? undefined
        : {
            locationId: user.assignedLocation ?? "__no_location__",
          },
  };
}
