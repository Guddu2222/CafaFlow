import React, { createContext, useContext, useState, useEffect } from 'react';
import { ITable, ITableSession } from '../types/table';

interface TableContextType {
  activeTable: {
    id: string;
    tableNumber: string;
    capacity: number;
    location: string;
    publicToken: string;
  } | null;
  tableSession: ITableSession | null;
  setQrTableContext: (
    table: { id: string; tableNumber: string; capacity: number; location: string; publicToken: string },
    session: ITableSession
  ) => void;
  clearTableContext: () => void;
}

const TableContext = createContext<TableContextType | undefined>(undefined);

export const TableProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeTable, setActiveTable] = useState<TableContextType['activeTable']>(() => {
    const saved = sessionStorage.getItem('cafeflow_active_table');
    return saved ? JSON.parse(saved) : null;
  });

  const [tableSession, setTableSession] = useState<ITableSession | null>(() => {
    const saved = sessionStorage.getItem('cafeflow_table_session');
    return saved ? JSON.parse(saved) : null;
  });

  const setQrTableContext = (
    table: { id: string; tableNumber: string; capacity: number; location: string; publicToken: string },
    session: ITableSession
  ) => {
    setActiveTable(table);
    setTableSession(session);
    sessionStorage.setItem('cafeflow_active_table', JSON.stringify(table));
    sessionStorage.setItem('cafeflow_table_session', JSON.stringify(session));
  };

  const clearTableContext = () => {
    setActiveTable(null);
    setTableSession(null);
    sessionStorage.removeItem('cafeflow_active_table');
    sessionStorage.removeItem('cafeflow_table_session');
  };

  return (
    <TableContext.Provider value={{ activeTable, tableSession, setQrTableContext, clearTableContext }}>
      {children}
    </TableContext.Provider>
  );
};

export const useTableContext = () => {
  const context = useContext(TableContext);
  if (!context) {
    throw new Error('useTableContext must be used within a TableProvider');
  }
  return context;
};
