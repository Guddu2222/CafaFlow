import { ITable } from './table';

export type ReservationStatus = 'PENDING' | 'CONFIRMED' | 'SEATED' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW';

export interface IReservation {
  _id: string;
  reservationNumber: string;
  customerId: string;
  tableId: ITable | string;
  date: string;
  startTime: string;
  endTime: string;
  partySize: number;
  status: ReservationStatus;
  customerSnapshot: {
    name: string;
    email: string;
    phone?: string;
  };
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface IAvailabilitySearchResponse {
  date: string;
  startTime: string;
  endTime: string;
  partySize: number;
  availableTables: ITable[];
}
