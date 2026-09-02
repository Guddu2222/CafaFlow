import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { kitchenApi, IKitchenOrder } from '../services/kitchenApi';
import { socketService } from '../services/socket';
import { OrderStatus } from '../types/order';
import { useToast } from '../components/ui/Toast';
import { Utensils, Volume2, VolumeX, Clock, CheckCircle, Play, Sparkles, RefreshCw, Wifi, WifiOff } from 'lucide-react';

export const KitchenDisplayPage: React.FC = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [isConnected, setIsConnected] = useState<boolean>(true);

  // Fetch initial kitchen orders
  const { data, isLoading, refetch } = useQuery({
    queryKey: ['kitchen-orders'],
    queryFn: () => kitchenApi.getKitchenOrders(),
    refetchInterval: 30000, // 30s safety fallback polling
  });

  const orders = data?.data?.orders || [];

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: OrderStatus }) =>
      kitchenApi.updateOrderStatus(id, status),
    onSuccess: (_, variables) => {
      showToast('success', `Order status updated to ${variables.status}`);
      queryClient.invalidateQueries({ queryKey: ['kitchen-orders'] });
    },
    onError: (err: any) => {
      showToast('error', err.response?.data?.message || 'Failed to update order status');
    },
  });

  // Sound chime synthesizer using Web Audio API
  const playNewOrderBeep = () => {
    if (!soundEnabled) return;
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, audioCtx.currentTime); // D5
      osc.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.3); // A5

      gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.4);

      osc.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start();
      osc.stop(audioCtx.currentTime + 0.4);
    } catch (_e) {
      // AudioContext unallowed before user gesture fallback
    }
  };

  // Socket.IO Real-time Subscriptions
  useEffect(() => {
    const socket = socketService.connect();
    socketService.joinRoom('kitchen');

    setIsConnected(socket.connected);

    const handleConnect = () => setIsConnected(true);
    const handleDisconnect = () => setIsConnected(false);

    const handleOrderCreated = () => {
      playNewOrderBeep();
      showToast('info', '🔔 New Order Arrived in Kitchen!');
      queryClient.invalidateQueries({ queryKey: ['kitchen-orders'] });
    };

    const handleOrderUpdated = () => {
      queryClient.invalidateQueries({ queryKey: ['kitchen-orders'] });
    };

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);

    socketService.on('order.created', handleOrderCreated);
    socketService.on('order.preparing', handleOrderUpdated);
    socketService.on('order.ready', handleOrderUpdated);
    socketService.on('order.completed', handleOrderUpdated);
    socketService.on('order.cancelled', handleOrderUpdated);

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socketService.leaveRoom('kitchen');
    };
  }, [queryClient, soundEnabled]);

  const filterByStatus = (status: OrderStatus) => {
    return orders.filter((o) => {
      if (status === 'CONFIRMED') {
        return o.status === 'CONFIRMED' || o.status === 'PENDING';
      }
      return o.status === status;
    });
  };

  const getElapsedTimeMinutes = (createdAt: string) => {
    const elapsed = Math.floor((new Date().getTime() - new Date(createdAt).getTime()) / 60000);
    return elapsed;
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white p-4 sm:p-6 space-y-6">
      {/* Top KDS Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-900/80 p-5 rounded-2xl border border-slate-800 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl">
            <Utensils className="w-6 h-6 text-amber-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white tracking-wide">KITCHEN DISPLAY SYSTEM (KDS)</h1>
            <p className="text-xs text-slate-400">Live Real-Time Operational Queue</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Connection Status Pill */}
          <div
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${
              isConnected
                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
            }`}
          >
            {isConnected ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
            {isConnected ? 'LIVE ENGINE ACTIVE' : 'RECONNECTING...'}
          </div>

          {/* Sound Toggle */}
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`p-2.5 rounded-xl border transition-all ${
              soundEnabled
                ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                : 'bg-slate-900 text-slate-500 border-slate-800'
            }`}
            title={soundEnabled ? 'Disable Order Sound' : 'Enable Order Sound'}
          >
            {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
          </button>

          <button
            onClick={() => refetch()}
            className="p-2.5 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-xl border border-slate-800"
            title="Manual Refresh"
          >
            <RefreshCw className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Kanban Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-pulse">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-96 bg-slate-900/60 rounded-2xl border border-slate-800"></div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Column 1: NEW / CONFIRMED ORDERS */}
          <div className="bg-slate-900/40 rounded-2xl border border-slate-800 p-4 space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-slate-800">
              <h2 className="text-base font-bold text-amber-400 flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping"></span> NEW ORDERS (
                {filterByStatus('CONFIRMED').length})
              </h2>
            </div>

            <div className="space-y-4 max-h-[calc(100vh-220px)] overflow-y-auto pr-1">
              {filterByStatus('CONFIRMED').length === 0 ? (
                <div className="text-center py-12 text-slate-600 text-sm">No new orders in queue</div>
              ) : (
                filterByStatus('CONFIRMED').map((order) => (
                  <KitchenOrderCard
                    key={order._id}
                    order={order}
                    elapsed={getElapsedTimeMinutes(order.createdAt)}
                    actionLabel="Start Preparing"
                    actionIcon={<Play className="w-4 h-4" />}
                    actionClass="bg-amber-500 hover:bg-amber-600 text-slate-950"
                    onAction={() => updateStatusMutation.mutate({ id: order._id, status: 'PREPARING' })}
                    isPending={updateStatusMutation.isPending}
                  />
                ))
              )}
            </div>
          </div>

          {/* Column 2: PREPARING ORDERS */}
          <div className="bg-slate-900/40 rounded-2xl border border-slate-800 p-4 space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-slate-800">
              <h2 className="text-base font-bold text-cyan-400 flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-400"></span> PREPARING (
                {filterByStatus('PREPARING').length})
              </h2>
            </div>

            <div className="space-y-4 max-h-[calc(100vh-220px)] overflow-y-auto pr-1">
              {filterByStatus('PREPARING').length === 0 ? (
                <div className="text-center py-12 text-slate-600 text-sm">No orders currently preparing</div>
              ) : (
                filterByStatus('PREPARING').map((order) => (
                  <KitchenOrderCard
                    key={order._id}
                    order={order}
                    elapsed={getElapsedTimeMinutes(order.createdAt)}
                    actionLabel="Mark Ready"
                    actionIcon={<Sparkles className="w-4 h-4" />}
                    actionClass="bg-cyan-500 hover:bg-cyan-600 text-slate-950"
                    onAction={() => updateStatusMutation.mutate({ id: order._id, status: 'READY' })}
                    isPending={updateStatusMutation.isPending}
                  />
                ))
              )}
            </div>
          </div>

          {/* Column 3: READY ORDERS */}
          <div className="bg-slate-900/40 rounded-2xl border border-slate-800 p-4 space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-slate-800">
              <h2 className="text-base font-bold text-emerald-400 flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span> READY FOR SERVE (
                {filterByStatus('READY').length})
              </h2>
            </div>

            <div className="space-y-4 max-h-[calc(100vh-220px)] overflow-y-auto pr-1">
              {filterByStatus('READY').length === 0 ? (
                <div className="text-center py-12 text-slate-600 text-sm">No orders ready for pickup</div>
              ) : (
                filterByStatus('READY').map((order) => (
                  <KitchenOrderCard
                    key={order._id}
                    order={order}
                    elapsed={getElapsedTimeMinutes(order.createdAt)}
                    actionLabel="Complete Order"
                    actionIcon={<CheckCircle className="w-4 h-4" />}
                    actionClass="bg-emerald-500 hover:bg-emerald-600 text-slate-950"
                    onAction={() => updateStatusMutation.mutate({ id: order._id, status: 'COMPLETED' })}
                    isPending={updateStatusMutation.isPending}
                  />
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

interface KitchenOrderCardProps {
  order: IKitchenOrder;
  elapsed: number;
  actionLabel: string;
  actionIcon: React.ReactNode;
  actionClass: string;
  onAction: () => void;
  isPending: boolean;
}

const KitchenOrderCard: React.FC<KitchenOrderCardProps> = ({
  order,
  elapsed,
  actionLabel,
  actionIcon,
  actionClass,
  onAction,
  isPending,
}) => {
  return (
    <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl space-y-3 shadow-lg">
      <div className="flex justify-between items-start">
        <div>
          <span className="text-xl font-extrabold text-white font-mono">{order.orderNumber}</span>
          <div className="mt-0.5">
            {order.orderType === 'DINE_IN' && order.tableId ? (
              <span className="inline-block bg-amber-500/10 text-amber-400 font-bold px-2 py-0.5 rounded text-xs">
                TABLE {order.tableId.tableNumber} ({order.tableId.location})
              </span>
            ) : (
              <span className="inline-block bg-slate-800 text-slate-300 font-bold px-2 py-0.5 rounded text-xs">
                {order.orderType}
              </span>
            )}
          </div>
        </div>

        <span
          className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg ${
            elapsed > 15
              ? 'bg-rose-500/20 text-rose-400 animate-pulse'
              : 'bg-slate-800 text-slate-400'
          }`}
        >
          <Clock className="w-3.5 h-3.5" /> {elapsed} min
        </span>
      </div>

      {/* Items list */}
      <div className="space-y-2 py-2 border-y border-slate-800/80">
        {order.items.map((item, idx) => (
          <div key={idx} className="text-sm">
            <div className="flex justify-between font-semibold text-slate-200">
              <span>
                <span className="text-amber-400 font-bold mr-1.5">{item.quantity}×</span> {item.name}
              </span>
            </div>
            {item.selectedCustomizations && item.selectedCustomizations.length > 0 && (
              <div className="pl-5 text-xs text-slate-400 space-y-0.5">
                {item.selectedCustomizations.map((cust, cIdx) => (
                  <div key={cIdx}>
                    • {cust.groupName}: <span className="text-amber-300/80 font-medium">{cust.optionName}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {order.notes && (
        <div className="text-xs bg-slate-950 p-2 rounded-lg text-amber-300/90 italic">
          Note: "{order.notes}"
        </div>
      )}

      {/* Action Button */}
      <button
        onClick={onAction}
        disabled={isPending}
        className={`w-full py-2.5 px-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-md ${actionClass}`}
      >
        {actionIcon} {isPending ? 'Updating...' : actionLabel}
      </button>
    </div>
  );
};
