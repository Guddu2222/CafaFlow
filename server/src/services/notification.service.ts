import { Notification, NotificationType } from '../models/Notification.js';
import { getIO } from '../socket/socket.server.js';
import { Types } from 'mongoose';

export interface ICreateNotificationInput {
  userId: string | Types.ObjectId;
  type: NotificationType;
  title: string;
  message: string;
  metadata?: Record<string, any>;
}

export class NotificationService {
  public static async createNotification(input: ICreateNotificationInput) {
    const notification = await Notification.create({
      userId: new Types.ObjectId(input.userId),
      type: input.type,
      title: input.title,
      message: input.message,
      metadata: input.metadata || {},
    });

    const io = getIO();
    if (io) {
      io.to(`user:${input.userId.toString()}`).emit('notification.new', {
        id: notification._id.toString(),
        type: notification.type,
        title: notification.title,
        message: notification.message,
        createdAt: notification.createdAt.toISOString(),
      });
    }

    return notification;
  }

  public static async getUserNotifications(userId: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [notifications, total, unreadCount] = await Promise.all([
      Notification.find({ userId: new Types.ObjectId(userId) })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Notification.countDocuments({ userId: new Types.ObjectId(userId) }),
      Notification.countDocuments({ userId: new Types.ObjectId(userId), read: false }),
    ]);

    return {
      notifications,
      total,
      unreadCount,
      page,
      pages: Math.ceil(total / limit),
    };
  }

  public static async markAsRead(notificationId: string, userId: string) {
    const notification = await Notification.findOneAndUpdate(
      { _id: notificationId, userId: new Types.ObjectId(userId) },
      { read: true },
      { new: true }
    );
    return notification;
  }

  public static async markAllAsRead(userId: string) {
    await Notification.updateMany(
      { userId: new Types.ObjectId(userId), read: false },
      { read: true }
    );
  }
}
