import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { reservationApi } from '../services/reservationApi';
import { ReservationStatus } from '../types/reservation';
import { useToast } from '../components/ui/Toast';
import { Calendar, Clock, Users, MapPin, XCircle, CheckCircle2, AlertCircle } from 'lucide-react';

export const CustomerMyReservationsPage: React.FC = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const [filterTab, setFilterTab] = useState<'UPCOMING' | 'PAST' | 'CANCELLED'>('UPCOMING');

  const { data, isLoading } = useQuery({
    queryKey: ['customer-reservations'],
    queryFn: () => reservationApi.getCustomerReservations(),
  });

  const reservations = data?.data?.reservations || [];

  const cancelMutation = useMutation({
    mutationFn: (id: string) => reservationApi.cancelReservation(id),
    onSuccess: () => {
      showToast('success', 'Reservation cancelled successfully');
      queryClient.invalidateQueries({ queryKey: ['customer-reservations'] });
    },
    onError: (err: any) => {
      showToast('error', err.response?.data?.message || 'Failed to cancel reservation');
    },
  });

  const filteredReservations = reservations.filter((res) => {
    if (filterTab === 'CANCELLED') {
      return res.status === 'CANCELLED';
    }
    if (filterTab === 'PAST') {
      return ['COMPLETED', 'NO_SHOW'].includes(res.status);
    }
    return ['PENDING', 'CONFIRMED', 'SEATED'].includes(res.status);
  });

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-900/60 p-6 rounded-2xl border border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Calendar className="text-amber-400 w-6 h-6" /> My Table Reservations
          </h1>
          <p className="text-sm text-slate-400 mt-1">View upcoming dining bookings and past reservation history.</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-800 gap-6">
        <button
          onClick={() => setFilterTab('UPCOMING')}
          className={`pb-3 text-sm font-semibold border-b-2 transition-all ${
            filterTab === 'UPCOMING'
              ? 'border-amber-500 text-amber-400'
              : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          Upcoming
        </button>
        <button
          onClick={() => setFilterTab('PAST')}
          className={`pb-3 text-sm font-semibold border-b-2 transition-all ${
            filterTab === 'PAST'
              ? 'border-amber-500 text-amber-400'
              : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          Past
        </button>
        <button
          onClick={() => setFilterTab('CANCELLED')}
          className={`pb-3 text-sm font-semibold border-b-2 transition-all ${
            filterTab === 'CANCELLED'
              ? 'border-amber-500 text-amber-400'
              : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          Cancelled
        </button>
      </div>

      {/* Cards List */}
      {isLoading ? (
        <div className="space-y-4 animate-pulse">
          {[1, 2].map((i) => (
            <div key={i} className="h-32 bg-slate-900/60 rounded-2xl border border-slate-800"></div>
          ))}
        </div>
      ) : filteredReservations.length === 0 ? (
        <div className="text-center py-12 bg-slate-900/40 rounded-2xl border border-slate-800">
          <Calendar className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-lg font-medium text-white">No Reservations Found</h3>
          <p className="text-sm text-slate-400 mt-1">You have no {filterTab.toLowerCase()} table bookings.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredReservations.map((res) => {
            const tableObj = typeof res.tableId === 'object' ? res.tableId : null;

            return (
              <div
                key={res._id}
                className="bg-slate-900 border border-slate-800 p-5 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shadow-lg"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <span className="text-base font-bold text-white font-mono">{res.reservationNumber}</span>
                    <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                      {res.status}
                    </span>
                  </div>

                  <div className="flex items-center gap-4 text-xs text-slate-300">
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
                        Table {tableObj.tableNumber}
                      </span>
                    )}
                  </div>
                </div>

                {['PENDING', 'CONFIRMED'].includes(res.status) && (
                  <button
                    onClick={() => cancelMutation.mutate(res._id)}
                    disabled={cancelMutation.isPending}
                    className="px-4 py-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 rounded-xl text-xs font-semibold transition-all self-end sm:self-auto"
                  >
                    Cancel Booking
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
