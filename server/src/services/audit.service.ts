import { AuditLog } from '../models/AuditLog.js';
import { Types } from 'mongoose';

export interface ICreateAuditLogInput {
  actorId?: string | Types.ObjectId;
  actorRole?: string;
  action: string;
  resourceType: string;
  resourceId?: string;
  metadata?: Record<string, any>;
}

export class AuditService {
  public static async log(input: ICreateAuditLogInput) {
    try {
      await AuditLog.create({
        actorId: input.actorId ? new Types.ObjectId(input.actorId) : undefined,
        actorRole: input.actorRole,
        action: input.action,
        resourceType: input.resourceType,
        resourceId: input.resourceId,
        metadata: input.metadata || {},
      });
    } catch (error) {
      console.error('AuditLog creation failed:', error);
    }
  }
}
