import { AuditActionType } from "@prisma/client";

import { db } from "@/lib/db";

type AuditInput = {
  actionType: AuditActionType;
  entityType: string;
  entityId: string;
  locationId?: string | null;
  summary: string;
  beforeState?: unknown;
  afterState?: unknown;
  metadata?: unknown;
  userId?: string | null;
};

export async function createAuditLog(input: AuditInput) {
  return db.auditLog.create({
    data: {
      actionType: input.actionType,
      entityType: input.entityType,
      entityId: input.entityId,
      locationId: input.locationId ?? null,
      summary: input.summary,
      beforeState: input.beforeState ? JSON.stringify(input.beforeState) : null,
      afterState: input.afterState ? JSON.stringify(input.afterState) : null,
      metadataJson: input.metadata ? JSON.stringify(input.metadata) : null,
      userId: input.userId ?? null,
    },
  });
}
