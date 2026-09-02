import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { reservationApi } from '../services/reservationApi';
import { ITable } from '../types/table';
import { IReservation } from '../types/reservation';
import { useToast } from '../components/ui/Toast';
import { Calendar, Clock, Users, MapPin, CheckCircle2, ArrowRight, ArrowLeft, Loader2 } from 'lucide-react';

export const CustomerReservationsPage: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const todayStr = new Date().toISOString().split('T')[0];

  const [step, setStep] = useState<number>(1);
  const [date, setDate] = useState<string>(todayStr);
  const [timeSlot, setTimeSlot] = useState<string>('19:00');
  const [partySize, setPartySize] = useState<number>(2);
  const [selectedTable, setSelectedTable] = useState<ITable | null>(null);
  const [phone, setPhone] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [createdReservation, setCreatedReservation] = useState<IReservation | null>(null);

  const timeSlots = [
    '12:00',
    '12:30',
    '13:00',
    '13:30',
    '14:00',
    '18:00',
    '18:30',
    '19:00',
    '19:30',
    '20:00',
    '20:30',
    '21:00',
  ];

  // Construct ISO startTime string
  const startTimestamp = `${date}T${timeSlot}:00.000Z`;

  const { data: availabilityData, isLoading: isAvailabilityLoading, refetch: searchAvailability } = useQuery({
    queryKey: ['reservation-availability', date, timeSlot, partySize],
    queryFn: () =>
      reservationApi.getAvailability({
        date,
        startTime: startTimestamp,
        partySize,
      }),
    enabled: false,
  });

  const availableTables = availabilityData?.data?.availableTables || [];

  const reservationMutation = useMutation({
    mutationFn: () =>
      reservationApi.createReservation({
        tableId: selectedTable!._id,
        date,
        startTime: startTimestamp,
        partySize,
        notes,
        phone,
      }),
    onSuccess: (res) => {
      showToast('success', 'Reservation booked successfully!');
      if (res.data?.reservation) {
        setCreatedReservation(res.data.reservation);
        setStep(6); // Move to confirmation step
      }
    },
    onError: (err: any) => {
      showToast('error', err.response?.data?.message || 'Failed to book reservation');
    },
  });

  const handleSearchTables = async () => {
    await searchAvailability();
    setStep(4);
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">
      <div className="text-center space-y-2">
        <div className="w-12 h-12 bg-amber-500/10 text-amber-400 rounded-2xl flex items-center justify-center mx-auto border border-amber-500/20">
          <Calendar className="w-6 h-6" />
        </div>
        <h1 className="text-3xl font-extrabold text-white">Reserve a Table</h1>
        <p className="text-sm text-slate-400">Book your dining experience in advance at CaféFlow.</p>
      </div>

      {/* Progress Steps */}
      {step < 6 && (
        <div className="flex items-center justify-between bg-slate-900/60 p-4 rounded-2xl border border-slate-800">
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className={`flex items-center gap-2 ${
                step === i ? 'text-amber-400 font-bold' : step > i ? 'text-emerald-400' : 'text-slate-600'
              }`}
            >
              <span
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border ${
                  step === i
                    ? 'bg-amber-500/20 border-amber-500 text-amber-400'
                    : step > i
                    ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400'
                    : 'border-slate-800 text-slate-600'
                }`}
              >
                {i}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Step 1 & 2 & 3: Date, Guests, Time */}
      {step === 1 && (
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl space-y-6">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Calendar className="w-5 h-5 text-amber-400" /> Select Date & Guests
          </h3>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Reservation Date</label>
              <input
                type="date"
                min={todayStr}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Number of Guests</label>
              <div className="flex items-center justify-between bg-slate-950 border border-slate-800 rounded-xl p-2">
                <button
                  onClick={() => setPartySize(Math.max(1, partySize - 1))}
                  className="w-10 h-10 rounded-lg bg-slate-900 text-white font-bold text-lg hover:bg-slate-800"
                >
                  -
                </button>
                <span className="text-lg font-bold text-white flex items-center gap-2">
                  <Users className="w-5 h-5 text-amber-400" /> {partySize} Guest{partySize > 1 ? 's' : ''}
                </span>
                <button
                  onClick={() => setPartySize(Math.min(20, partySize + 1))}
                  className="w-10 h-10 rounded-lg bg-slate-900 text-white font-bold text-lg hover:bg-slate-800"
                >
                  +
                </button>
              </div>
            </div>
          </div>

          <button
            onClick={() => setStep(2)}
            className="w-full py-3.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-2xl flex items-center justify-center gap-2 transition-all"
          >
            Next: Select Time <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {step === 2 && (
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl space-y-6">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Clock className="w-5 h-5 text-amber-400" /> Select Time Slot
          </h3>

          <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
            {timeSlots.map((slot) => (
              <button
                key={slot}
                onClick={() => setTimeSlot(slot)}
                className={`py-3 px-2 rounded-xl text-sm font-bold border transition-all ${
                  timeSlot === slot
                    ? 'bg-amber-500 text-slate-950 border-amber-500 shadow-lg shadow-amber-500/10'
                    : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700'
                }`}
              >
                {slot}
              </button>
            ))}
          </div>

          <div className="flex gap-3 pt-2">
            <button
              onClick={() => setStep(1)}
              className="flex-1 py-3 bg-slate-800 text-slate-300 font-semibold rounded-xl text-sm"
            >
              Back
            </button>
            <button
              onClick={handleSearchTables}
              className="flex-1 py-3 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-xl text-sm flex items-center justify-center gap-2"
            >
              Find Available Tables <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Step 4: Available Table Selection */}
      {step === 4 && (
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl space-y-6">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <MapPin className="w-5 h-5 text-amber-400" /> Choose Available Table
          </h3>

          {isAvailabilityLoading ? (
            <div className="py-8 text-center text-slate-400 flex flex-col items-center gap-2">
              <Loader2 className="w-6 h-6 animate-spin text-amber-400" /> Checking interval table availability...
            </div>
          ) : availableTables.length === 0 ? (
            <div className="text-center py-8 text-slate-400 space-y-2">
              <p className="text-base font-semibold text-white">No Tables Available</p>
              <p className="text-xs text-slate-500">All suitable tables are reserved for this time slot. Try another time.</p>
              <button
                onClick={() => setStep(2)}
                className="mt-2 px-4 py-2 bg-slate-800 text-amber-400 rounded-xl text-xs font-bold"
              >
                Change Time Slot
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {availableTables.map((tbl) => (
                <div
                  key={tbl._id}
                  onClick={() => setSelectedTable(tbl)}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                    selectedTable?._id === tbl._id
                      ? 'bg-amber-500/10 border-amber-500 text-white'
                      : 'bg-slate-950 border-slate-800 hover:border-slate-700 text-slate-300'
                  }`}
                >
                  <div className="font-bold text-base text-white">Table {tbl.tableNumber}</div>
                  <div className="text-xs text-slate-400 capitalize">{tbl.location.toLowerCase()} floor • {tbl.capacity} Seats</div>
                </div>
              ))}
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button
              onClick={() => setStep(2)}
              className="flex-1 py-3 bg-slate-800 text-slate-300 font-semibold rounded-xl text-sm"
            >
              Back
            </button>
            <button
              onClick={() => setStep(5)}
              disabled={!selectedTable}
              className="flex-1 py-3 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-slate-950 font-bold rounded-xl text-sm flex items-center justify-center gap-2"
            >
              Next: Contact Info <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Step 5: Contact Info */}
      {step === 5 && selectedTable && (
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl space-y-6">
          <h3 className="text-lg font-bold text-white">Confirm Booking Details</h3>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Contact Phone Number</label>
              <input
                type="tel"
                placeholder="+1 555-0199"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Special Requests / Notes</label>
              <textarea
                placeholder="High chair needed, anniversary celebration, etc."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-amber-500 h-24"
              />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              onClick={() => setStep(4)}
              className="flex-1 py-3 bg-slate-800 text-slate-300 font-semibold rounded-xl text-sm"
            >
              Back
            </button>
            <button
              onClick={() => reservationMutation.mutate()}
              disabled={reservationMutation.isPending}
              className="flex-1 py-3 bg-amber-500 hover:bg-amber-600 text-slate-950 font-extrabold rounded-xl text-sm flex items-center justify-center gap-2"
            >
              {reservationMutation.isPending ? 'Confirming...' : 'Confirm Reservation'}
            </button>
          </div>
        </div>
      )}

      {/* Step 6: Instant Confirmation Card */}
      {step === 6 && createdReservation && (
        <div className="bg-slate-900 border border-slate-800 p-8 rounded-3xl text-center space-y-6 shadow-2xl">
          <div className="w-16 h-16 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <div>
            <h2 className="text-2xl font-bold text-white">Reservation Confirmed!</h2>
            <p className="text-xs text-slate-400 mt-1">We look forward to hosting you at CaféFlow.</p>
          </div>

          <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800/80 space-y-3 text-left">
            <div className="flex justify-between border-b border-slate-800/80 pb-2">
              <span className="text-xs text-slate-400">Reservation Number</span>
              <span className="text-sm font-bold text-amber-400 font-mono">{createdReservation.reservationNumber}</span>
            </div>
            <div className="flex justify-between border-b border-slate-800/80 pb-2">
              <span className="text-xs text-slate-400">Date</span>
              <span className="text-sm font-semibold text-white">{createdReservation.date}</span>
            </div>
            <div className="flex justify-between border-b border-slate-800/80 pb-2">
              <span className="text-xs text-slate-400">Time</span>
              <span className="text-sm font-semibold text-white">
                {new Date(createdReservation.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
            <div className="flex justify-between border-b border-slate-800/80 pb-2">
              <span className="text-xs text-slate-400">Guests</span>
              <span className="text-sm font-semibold text-white">{createdReservation.partySize}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-xs text-slate-400">Assigned Table</span>
              <span className="text-sm font-semibold text-amber-400">Table {selectedTable?.tableNumber}</span>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => navigate('/customer/reservations')}
              className="flex-1 py-3 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-xl text-sm"
            >
              View My Reservations
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
