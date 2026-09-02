import { apiClient } from './apiClient';

export interface IOperationsSummary {
  activeOrders: number;
  preparingOrders: number;
  readyOrders: number;
  occupiedTables: number;
  totalTables: number;
  reservationsToday: number;
}

export const operationsApi = {
  getSummary: () =>
    apiClient.get<IOperationsSummary>('/admin/operations/summary'),
};
