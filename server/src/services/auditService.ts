import { AuditLog } from '../models/AuditLog.js';
import { IUser } from '../models/User.js';

export async function logAudit(params: {
  actor: IUser;
  action: string;
  resource: string;
  resourceId?: string;
  details?: Record<string, unknown>;
  ipAddress?: string;
}): Promise<void> {
  try {
    await AuditLog.create({
      actor: params.actor._id,
      actorEmail: params.actor.email,
      actorRole: params.actor.role,
      action: params.action,
      resource: params.resource,
      resourceId: params.resourceId,
      details: params.details,
      ipAddress: params.ipAddress,
    });
  } catch (err) {
    console.error('Audit log error:', err);
  }
}
