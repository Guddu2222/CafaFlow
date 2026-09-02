import { apiClient } from './apiClient';
import { INotification } from '../types/notification';

export const notificationApi = {
  getNotifications: (params?: { page?: number; limit?: number }) => {
    const queryParts: string[] = [];
    if (params?.page) queryParts.push(`page=${params.page}`);
    if (params?.limit) queryParts.push(`limit=${params.limit}`);
    const queryString = queryParts.length > 0 ? `?${queryParts.join('&')}` : '';

    return apiClient.get<{
      notifications: INotification[];
      total: number;
      unreadCount: number;
      page: number;
      pages: number;
    }>(`/notifications${queryString}`);
  },

  markRead: (id: string) =>
    apiClient.patch<{ notification: INotification }>(`/notifications/${id}/read`),

  markAllRead: () =>
    apiClient.patch<null>('/notifications/read-all'),
};
