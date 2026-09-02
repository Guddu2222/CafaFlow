import { TableSession } from '../models/TableSession.js';
import crypto from 'crypto';
import { Types } from 'mongoose';

export class TableSessionService {
  /**
   * Get existing active session for table or create a new active TableSession
   */
  public static async getOrCreateActiveSession(tableId: string | Types.ObjectId) {
    const tableObjectId = new Types.ObjectId(tableId);

    let session = await TableSession.findOne({
      tableId: tableObjectId,
      active: true,
    });

    if (!session) {
      const sessionId = `sess_${crypto.randomBytes(8).toString('hex')}`;
      session = await TableSession.create({
        sessionId,
        tableId: tableObjectId,
        startedAt: new Date(),
        active: true,
      });
    }

    return session;
  }

  /**
   * Close active table session safely
   */
  public static async closeSession(sessionId: string) {
    const session = await TableSession.findOneAndUpdate(
      { sessionId, active: true },
      { active: false, endedAt: new Date() },
      { new: true }
    );
    return session;
  }
}
