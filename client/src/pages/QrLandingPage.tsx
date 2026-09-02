import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { tableApi } from '../services/tableApi';
import { useTableContext } from '../context/TableContext';
import { Coffee, MapPin, ArrowRight, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';

export const QrLandingPage: React.FC = () => {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const { setQrTableContext } = useTableContext();

  const { data, isLoading, error } = useQuery({
    queryKey: ['qr-token', token],
    queryFn: () => tableApi.resolveQrToken(token || ''),
    enabled: !!token,
    retry: 1,
  });

  const qrData = data?.data;

  useEffect(() => {
    if (qrData?.table && qrData?.tableSession) {
      setQrTableContext(qrData.table, qrData.tableSession);
    }
  }, [qrData, setQrTableContext]);

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 max-w-md w-full text-center space-y-6 shadow-2xl relative overflow-hidden">
        {/* Decorative Glow */}
        <div className="absolute -top-12 -left-12 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl pointer-events-none"></div>

        <div className="w-16 h-16 bg-amber-500/10 border border-amber-500/20 rounded-2xl flex items-center justify-center mx-auto text-amber-400">
          <Coffee className="w-8 h-8" />
        </div>

        {isLoading ? (
          <div className="py-8 space-y-3">
            <Loader2 className="w-8 h-8 text-amber-400 animate-spin mx-auto" />
            <p className="text-sm text-slate-400">Validating table QR code...</p>
          </div>
        ) : error || !qrData ? (
          <div className="space-y-4">
            <div className="w-12 h-12 bg-rose-500/10 text-rose-400 rounded-full flex items-center justify-center mx-auto">
              <AlertCircle className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-white">Invalid QR Code</h2>
            <p className="text-xs text-slate-400">
              This QR token is invalid or the table is currently inactive. Please ask staff for assistance.
            </p>
            <button
              onClick={() => navigate('/menu')}
              className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-white font-semibold rounded-xl text-sm transition-all"
            >
              Browse Standard Menu
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 mb-3">
                <CheckCircle2 className="w-3.5 h-3.5" /> Table Verified
              </span>
              <h1 className="text-2xl font-extrabold text-white">{qrData.cafeName}</h1>
              <div className="mt-2 inline-flex items-center gap-2 bg-amber-500/10 border border-amber-500/20 px-4 py-2 rounded-xl text-amber-400 font-bold text-lg">
                <MapPin className="w-5 h-5" /> Table {qrData.table.tableNumber} ({qrData.table.location.toLowerCase()})
              </div>
            </div>

            <p className="text-sm text-slate-300">
              You are ordering directly from your table. Your items will be prepared and served straight to{' '}
              <strong className="text-amber-400">Table {qrData.table.tableNumber}</strong>.
            </p>

            <button
              onClick={() => navigate('/menu')}
              className="w-full py-3.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-extrabold rounded-2xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-amber-500/10 text-base"
            >
              Browse Menu & Start Order <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
