import React, { useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { operationsApi } from '../../services/operationsApi';
import { socketService } from '../../services/socket';
import { ShoppingBag, Utensils, Sparkles, MapPin, Calendar, Activity, RefreshCw } from 'lucide-react';

export const OperationsDashboardPage: React.FC = () => {
  const queryClient = useQueryClient();

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['operations-summary'],
    queryFn: () => operationsApi.getSummary(),
    refetchInterval: 30000,
  });

  const summary = data?.data || {
    activeOrders: 0,
    preparingOrders: 0,
    readyOrders: 0,
    occupiedTables: 0,
    totalTables: 0,
    reservationsToday: 0,
  };

  useEffect(() => {
    socketService.connect();
    socketService.joinRoom('admin:orders');

    const handleRefresh = () => {
      queryClient.invalidateQueries({ queryKey: ['operations-summary'] });
    };

    socketService.on('order.created', handleRefresh);
    socketService.on('order.preparing', handleRefresh);
    socketService.on('order.ready', handleRefresh);
    socketService.on('order.completed', handleRefresh);
    socketService.on('table.updated', handleRefresh);
    socketService.on('reservation.created', handleRefresh);

    return () => {
      socketService.leaveRoom('admin:orders');
    };
  }, [queryClient]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-900/60 p-6 rounded-2xl border border-slate-800 backdrop-blur-md">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Activity className="text-amber-400 w-6 h-6" /> Operations & Real-Time Monitor
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Live overview of active order queues, kitchen preparation, table occupancy, and reservations.
          </p>
        </div>
        <button
          onClick={() => refetch()}
          className="p-2.5 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-xl border border-slate-800 transition-colors"
          title="Refresh Summary"
        >
          <RefreshCw className="w-5 h-5" />
        </button>
      </div>

      {/* Metrics Cards Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-pulse">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 bg-slate-900/60 rounded-2xl border border-slate-800"></div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-slate-900/60 p-5 rounded-2xl border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs font-semibold uppercase tracking-wider">Active Orders</span>
              <ShoppingBag className="w-5 h-5 text-amber-400" />
            </div>
            <div className="text-3xl font-extrabold text-white font-mono">{summary.activeOrders}</div>
            <p className="text-xs text-slate-400">In confirmation & kitchen pipelines</p>
          </div>

          <div className="bg-slate-900/60 p-5 rounded-2xl border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs font-semibold uppercase tracking-wider">Preparing</span>
              <Utensils className="w-5 h-5 text-cyan-400" />
            </div>
            <div className="text-3xl font-extrabold text-cyan-400 font-mono">{summary.preparingOrders}</div>
            <p className="text-xs text-slate-400">Currently cooking on KDS</p>
          </div>

          <div className="bg-slate-900/60 p-5 rounded-2xl border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs font-semibold uppercase tracking-wider">Ready to Serve</span>
              <Sparkles className="w-5 h-5 text-emerald-400" />
            </div>
            <div className="text-3xl font-extrabold text-emerald-400 font-mono">{summary.readyOrders}</div>
            <p className="text-xs text-slate-400">Plated & waiting for pickup</p>
          </div>

          <div className="bg-slate-900/60 p-5 rounded-2xl border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs font-semibold uppercase tracking-wider">Occupied Tables</span>
              <MapPin className="w-5 h-5 text-purple-400" />
            </div>
            <div className="text-3xl font-extrabold text-purple-400 font-mono">
              {summary.occupiedTables} / {summary.totalTables}
            </div>
            <p className="text-xs text-slate-400">Active floor seating capacity</p>
          </div>
        </div>
      )}
    </div>
  );
};
