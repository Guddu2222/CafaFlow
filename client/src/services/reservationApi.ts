import { apiClient } from './apiClient';
import { IReservation, IAvailabilitySearchResponse, ReservationStatus } from '../types/reservation';

export interface CreateReservationPayload {
  tableId: string;
  date: string;
  startTime: string;
  partySize: number;
  notes?: string;
  phone?: string;
}

export const reservationApi = {
  getAvailability: (params: { date: string; startTime: string; partySize: number }) => {
    const query = `?date=${encodeURIComponent(params.date)}&startTime=${encodeURIComponent(params.startTime)}&partySize=${params.partySize}`;
    return apiClient.get<IAvailabilitySearchResponse>(`/reservations/availability${query}`);
  },

  createReservation: (payload: CreateReservationPayload) =>
    apiClient.post<{ reservation: IReservation }>('/reservations', payload),

  getCustomerReservations: () =>
    apiClient.get<{ reservations: IReservation[] }>('/reservations'),

  getReservationById: (id: string) =>
    apiClient.get<{ reservation: IReservation }>(`/reservations/${id}`),

  cancelReservation: (id: string) =>
    apiClient.patch<{ reservation: IReservation }>(`/reservations/${id}/cancel`),

  getAdminReservations: (params?: { date?: string; status?: string; search?: string }) => {
    const queryParts: string[] = [];
    if (params?.date) queryParts.push(`date=${encodeURIComponent(params.date)}`);
    if (params?.status) queryParts.push(`status=${encodeURIComponent(params.status)}`);
    if (params?.search) queryParts.push(`search=${encodeURIComponent(params.search)}`);
    const queryString = queryParts.length > 0 ? `?${queryParts.join('&')}` : '';

    return apiClient.get<{ reservations: IReservation[] }>(`/reservations/admin${queryString}`);
  },

  updateAdminReservationStatus: (id: string, status: ReservationStatus) =>
    apiClient.patch<{ reservation: IReservation }>(`/reservations/admin/${id}/status`, { status }),
};
