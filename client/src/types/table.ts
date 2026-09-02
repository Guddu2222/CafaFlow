export type TableLocation = 'INDOOR' | 'OUTDOOR' | 'UPSTAIRS' | 'BAR';
export type TableStatus = 'AVAILABLE' | 'OCCUPIED' | 'RESERVED' | 'CLEANING' | 'INACTIVE';

export interface ITable {
  _id: string;
  tableNumber: string;
  capacity: number;
  location: TableLocation;
  status: TableStatus;
  publicToken: string;
  qrCode?: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ITableSession {
  id: string;
  sessionId: string;
}

export interface IQrContextResponse {
  cafeName: string;
  table: {
    id: string;
    tableNumber: string;
    capacity: number;
    location: TableLocation;
    status: TableStatus;
    publicToken: string;
  };
  tableSession: ITableSession;
}
