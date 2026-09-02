import { apiClient } from './apiClient';
import { ITable, IQrContextResponse, TableLocation, TableStatus } from '../types/table';

export interface CreateTablePayload {
  tableNumber: string;
  capacity: number;
  location?: TableLocation;
}

export interface UpdateTablePayload {
  capacity?: number;
  location?: TableLocation;
  active?: boolean;
}

export const tableApi = {
  getTables: (params?: { location?: string; status?: string; active?: boolean }) => {
    const queryParts: string[] = [];
    if (params?.location) queryParts.push(`location=${encodeURIComponent(params.location)}`);
    if (params?.status) queryParts.push(`status=${encodeURIComponent(params.status)}`);
    if (params?.active !== undefined) queryParts.push(`active=${params.active}`);
    const queryString = queryParts.length > 0 ? `?${queryParts.join('&')}` : '';

    return apiClient.get<{ tables: ITable[] }>(`/tables${queryString}`);
  },

  getTableById: (id: string) =>
    apiClient.get<{ table: ITable }>(`/tables/${id}`),

  createTable: (payload: CreateTablePayload) =>
    apiClient.post<{ table: ITable }>('/tables', payload),

  updateTable: (id: string, payload: UpdateTablePayload) =>
    apiClient.patch<{ table: ITable }>(`/tables/${id}`, payload),

  updateTableStatus: (id: string, status: TableStatus) =>
    apiClient.patch<{ table: ITable }>(`/tables/${id}/status`, { status }),

  generateQrCode: (id: string) =>
    apiClient.post<{ table: ITable }>(`/tables/${id}/qr`),

  resolveQrToken: (token: string) =>
    apiClient.get<IQrContextResponse>(`/qr/tables/${token}`),
};
