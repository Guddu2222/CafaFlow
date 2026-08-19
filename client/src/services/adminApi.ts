import { apiClient } from './apiClient';

export interface AdminDashboardData {
  systemOverview: {
    totalUsers: number;
    totalCustomers: number;
    totalStaff: number;
    systemStatus: string;
    environment: string;
  };
  previewMetrics: {
    todayOrders: { value: number; status: string };
    todayRevenue: { value: string; status: string };
    activeTables: { value: number; status: string };
    inventoryAlerts: { value: number; status: string };
  };
  user: any;
}

export const adminApi = {
  getDashboard: () => apiClient.get<AdminDashboardData>('/admin/dashboard'),
};
