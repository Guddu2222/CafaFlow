import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { reservationApi } from '../../services/reservationApi';
import { ReservationStatus } from '../../types/reservation';
import { useToast } from '../../components/ui/Toast';
import { Calendar, Search, Users, Clock, Filter, CheckCircle2, UserCheck, AlertCircle, XCircle, MinusCircle } from 'lucide-react';

export const AdminReservationsPage: React.FC = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState<string>('');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-reservations', selectedStatus, selectedDate, searchTerm],
    queryFn: () =>
      reservationApi.getAdminReservations({
        status: selectedStatus !== 'ALL' ? selectedStatus : undefined,
        date: selectedDate || undefined,
        search: searchTerm || undefined,
      }),
  });

  const reservations = data?.data?.reservations || [];

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: ReservationStatus }) =>
      reservationApi.updateAdminReservationStatus(id, status),
    onSuccess: (_, variables) => {
      showToast('success', `Reservation marked as ${variables.status}`);
      queryClient.invalidateQueries({ queryKey: ['admin-reservations'] });
      queryClient.invalidateQueries({ queryKey: ['tables'] });
    },
    onError: (err: any) => {
      showToast('error', err.response?.data?.message || 'Failed to update reservation status');
    },
  });

  const getStatusBadge = (status: ReservationStatus) => {
    switch (status) {
      case 'PENDING':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <AlertCircle className="w-3.5 h-3.5" /> Pending
          </span>
        );
      case 'CONFIRMED':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-purple-500/10 text-purple-400 border border-purple-500/20">
            <CheckCircle2 className="w-3.5 h-3.5" /> Confirmed
          </span>
        );
      case 'SEATED':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <UserCheck className="w-3.5 h-3.5" /> Seated
          </span>
        );
      case 'COMPLETED':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/20">
            <CheckCircle2 className="w-3.5 h-3.5" /> Completed
          </span>
        );
      case 'CANCELLED':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20">
            <XCircle className="w-3.5 h-3.5" /> Cancelled
          </span>
        );
      case 'NO_SHOW':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-500/10 text-slate-400 border border-slate-500/20">
            <MinusCircle className="w-3.5 h-3.5" /> No Show
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-900/60 p-6 rounded-2xl border border-slate-800 backdrop-blur-md">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Calendar className="text-amber-400 w-6 h-6" /> Table Reservations & Guests
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Manage customer bookings, track arrival statuses, and mark seated or completed tables.
          </p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-900/40 p-4 rounded-2xl border border-slate-800">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search reservation # or customer name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
          />
        </div>

        <div>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-amber-500"
          />
        </div>

        <div>
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-amber-500"
          >
            <option value="ALL">All Statuses</option>
            <option value="PENDING">PENDING</option>
            <option value="CONFIRMED">CONFIRMED</option>
            <option value="SEATED">SEATED</option>
            <option value="COMPLETED">COMPLETED</option>
            <option value="CANCELLED">CANCELLED</option>
            <option value="NO_SHOW">NO_SHOW</option>
          </select>
        </div>
      </div>

      {/* Reservations List */}
      {isLoading ? (
        <div className="space-y-3 animate-pulse">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-28 bg-slate-900/60 rounded-2xl border border-slate-800"></div>
          ))}
        </div>
      ) : reservations.length === 0 ? (
        <div className="text-center py-12 bg-slate-900/40 rounded-2xl border border-slate-800">
          <Calendar className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-lg font-medium text-white">No Reservations Found</h3>
          <p className="text-sm text-slate-400 mt-1">Try clearing filters or selecting a different date.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {reservations.map((res) => {
            const tableObj = typeof res.tableId === 'object' ? res.tableId : null;

            return (
              <div
                key={res._id}
                className="bg-slate-900/60 p-5 rounded-2xl border border-slate-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:border-slate-700 transition-all"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-3">
                    <span className="text-lg font-bold text-white font-mono">{res.reservationNumber}</span>
                    {getStatusBadge(res.status)}
                  </div>

                  <div className="text-sm text-slate-300 flex items-center gap-4 pt-1">
                    <span className="font-medium text-white">{res.customerSnapshot.name}</span>
                    <span className="text-xs text-slate-400">{res.customerSnapshot.email}</span>
                    {res.customerSnapshot.phone && (
                      <span className="text-xs text-slate-400">{res.customerSnapshot.phone}</span>
                    )}
                  </div>

                  <div className="flex items-center gap-4 text-xs text-slate-400 pt-1">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-amber-400" /> {res.date}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-amber-400" />{' '}
                      {new Date(res.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-amber-400" /> {res.partySize} Guests
                    </span>
                    {tableObj && (
                      <span className="font-semibold text-amber-400">
                        Table {tableObj.tableNumber} ({tableObj.location})
                      </span>
                    )}
                  </div>
                </div>

                {/* Status Transition Controller */}
                <div className="flex items-center gap-2 self-end md:self-auto">
                  <label className="text-xs text-slate-400">Status:</label>
                  <select
                    value={res.status}
                    onChange={(e) =>
                      updateStatusMutation.mutate({
                        id: res._id,
                        status: e.target.value as ReservationStatus,
                      })
                    }
                    disabled={['COMPLETED', 'CANCELLED', 'NO_SHOW'].includes(res.status)}
                    className="bg-slate-950 border border-slate-800 text-xs text-white rounded-xl px-3 py-2 focus:outline-none focus:border-amber-500 disabled:opacity-50"
                  >
                    <option value="PENDING" disabled>
                      PENDING
                    </option>
                    <option value="CONFIRMED">CONFIRMED</option>
                    <option value="SEATED">SEATED</option>
                    <option value="COMPLETED">COMPLETED</option>
                    <option value="CANCELLED">CANCELLED</option>
                    <option value="NO_SHOW">NO_SHOW</option>
                  </select>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
