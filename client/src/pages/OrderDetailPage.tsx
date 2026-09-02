import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle2, Clock, MapPin, XCircle, ArrowLeft, RefreshCw, AlertCircle } from 'lucide-react';
import { useOrderDetails, useCancelOrder } from '../hooks/useOrders';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Skeleton } from '../components/ui/Skeleton';
import { socketService } from '../services/socket';

const ORDER_STEPS = [
  { status: 'PENDING', label: 'Order Received' },
  { status: 'CONFIRMED', label: 'Confirmed' },
  { status: 'PREPARING', label: 'Preparing' },
  { status: 'READY', label: 'Ready for Pickup / Delivery' },
  { status: 'COMPLETED', label: 'Completed' },
];

const getStepIndex = (status: string) => {
  switch (status) {
    case 'PENDING':
      return 0;
    case 'CONFIRMED':
      return 1;
    case 'PREPARING':
      return 2;
    case 'READY':
      return 3;
    case 'COMPLETED':
      return 4;
    default:
      return -1;
  }
};

export const OrderDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { data: order, isLoading, isError, refetch } = useOrderDetails(id || '');
  const cancelOrderMutation = useCancelOrder();

  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelError, setCancelError] = useState<string | null>(null);
  const [isLiveConnected, setIsLiveConnected] = useState(true);

  // Real-time socket subscription
  React.useEffect(() => {
    if (!order) return;
    const socket = socketService.connect();
    socketService.joinRoom(`order:${order._id}`);

    setIsLiveConnected(socket.connected);

    const handleConnect = () => setIsLiveConnected(true);
    const handleDisconnect = () => setIsLiveConnected(false);

    const handleStatusUpdate = () => {
      refetch();
    };

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);

    socketService.on('order.created', handleStatusUpdate);
    socketService.on('order.preparing', handleStatusUpdate);
    socketService.on('order.ready', handleStatusUpdate);
    socketService.on('order.completed', handleStatusUpdate);
    socketService.on('order.cancelled', handleStatusUpdate);

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socketService.leaveRoom(`order:${order._id}`);
    };
  }, [order, refetch]);

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
        <Skeleton className="h-10 w-64 rounded-xl" />
        <Skeleton className="h-32 w-full rounded-2xl" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

  if (isError || !order) {
    return (
      <div className="max-w-lg mx-auto py-16 px-4 text-center space-y-4">
        <XCircle className="w-12 h-12 text-red-500 mx-auto" />
        <h2 className="text-2xl font-bold text-espresso-900">Order Not Found</h2>
        <p className="text-espresso-600">The order you requested could not be located or you lack authorization to view it.</p>
        <Link to="/customer/orders">
          <Button variant="primary">Back to My Orders</Button>
        </Link>
      </div>
    );
  }

  const currentStep = getStepIndex(order.status);
  const isCancelled = order.status === 'CANCELLED';
  const canCancel = order.status === 'PENDING';

  const handleConfirmCancel = async () => {
    setCancelError(null);
    try {
      await cancelOrderMutation.mutateAsync({ id: order._id, reason: cancelReason });
      setIsCancelModalOpen(false);
    } catch (err: any) {
      setCancelError(err.response?.data?.message || 'Failed to cancel order.');
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Nav & Order Header */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <Link to="/customer/orders" className="inline-flex items-center text-xs font-semibold text-espresso-600 hover:text-espresso-900 transition-colors">
            <ArrowLeft className="w-4 h-4 mr-1" />
            Back to Order History
          </Link>

          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
              isLiveConnected
                ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20'
                : 'bg-amber-500/10 text-amber-600 border border-amber-500/20'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${isLiveConnected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`}></span>
            {isLiveConnected ? 'Live updates active' : 'Reconnecting...'}
          </span>
        </div>

        <div className="bg-white rounded-3xl border border-espresso-100 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl font-mono font-extrabold text-espresso-900">
                #{order.orderNumber}
              </h1>
              <Badge variant={isCancelled ? 'warning' : 'success'}>{order.status}</Badge>
              <span className="text-xs px-2.5 py-1 rounded-md bg-espresso-50 font-bold text-espresso-700 uppercase tracking-wider">
                {order.orderType}
              </span>
            </div>
            <p className="text-xs text-espresso-500 mt-1">
              Ordered on {new Date(order.createdAt).toLocaleString()}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={() => refetch()} title="Refresh status">
              <RefreshCw className="w-4 h-4" />
            </Button>

            {canCancel && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsCancelModalOpen(true)}
                className="text-red-600 hover:bg-red-50 border-red-200"
              >
                Cancel Order
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Order Status Timeline */}
      <div className="bg-white rounded-3xl border border-espresso-100 p-6 shadow-sm space-y-4">
        <h3 className="text-base font-bold text-espresso-900 flex items-center gap-2">
          <Clock className="w-5 h-5 text-espresso-600" />
          Order Progress Tracker
        </h3>

        {isCancelled ? (
          <div className="p-4 bg-red-50 border border-red-200 rounded-2xl text-red-800 text-sm flex items-start gap-3">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <div>
              <div className="font-bold">This order was cancelled.</div>
              {order.cancellationReason && (
                <div className="text-xs mt-1">Reason: {order.cancellationReason}</div>
              )}
            </div>
          </div>
        ) : (
          <div className="relative py-4">
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
              {ORDER_STEPS.map((step, idx) => {
                const isPassed = currentStep >= idx;
                const isCurrent = currentStep === idx;

                return (
                  <div key={step.status} className="flex flex-col items-center text-center space-y-2">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs transition-all ${
                        isCurrent
                          ? 'bg-espresso-900 text-white ring-4 ring-espresso-100 shadow-md'
                          : isPassed
                          ? 'bg-emerald-600 text-white'
                          : 'bg-espresso-100 text-espresso-400'
                      }`}
                    >
                      {isPassed ? <CheckCircle2 className="w-5 h-5" /> : idx + 1}
                    </div>
                    <span
                      className={`text-xs font-semibold ${
                        isCurrent ? 'text-espresso-900 font-bold' : isPassed ? 'text-espresso-800' : 'text-espresso-400'
                      }`}
                    >
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Order Details & Summary Snapshot */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Items List */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-espresso-100 p-6 shadow-sm space-y-4">
          <h3 className="text-base font-bold text-espresso-900 border-b border-espresso-100 pb-3">
            Ordered Items
          </h3>

          <div className="divide-y divide-espresso-100">
            {order.items.map((item, idx) => (
              <div key={idx} className="py-3 flex items-center justify-between gap-4">
                <div className="flex items-center space-x-3">
                  <img
                    src={item.image || 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&q=80&w=200'}
                    alt={item.name}
                    className="w-12 h-12 rounded-lg object-cover border border-espresso-100 flex-shrink-0"
                  />
                  <div>
                    <div className="text-sm font-bold text-espresso-900">
                      {item.quantity}× {item.name}
                    </div>
                    {item.selectedCustomizations && item.selectedCustomizations.length > 0 && (
                      <div className="text-xs text-espresso-500 mt-0.5">
                        {item.selectedCustomizations.map((c) => `${c.groupName}: ${c.optionName}`).join(', ')}
                      </div>
                    )}
                  </div>
                </div>

                <div className="text-right font-bold text-sm text-espresso-900">
                  ₹{item.subtotal}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Pricing & Customer Meta */}
        <div className="space-y-6">
          {/* Pricing Breakdown */}
          <div className="bg-white rounded-3xl border border-espresso-100 p-6 shadow-sm space-y-3">
            <h3 className="text-base font-bold text-espresso-900 border-b border-espresso-100 pb-3">
              Payment Snapshot
            </h3>

            <div className="space-y-2 text-xs text-espresso-700">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-semibold text-espresso-900">₹{order.pricing.subtotal}</span>
              </div>
              <div className="flex justify-between">
                <span>GST Tax (5%)</span>
                <span className="font-semibold text-espresso-900">₹{order.pricing.tax}</span>
              </div>
              {order.pricing.deliveryFee > 0 && (
                <div className="flex justify-between">
                  <span>Delivery Fee</span>
                  <span className="font-semibold text-espresso-900">₹{order.pricing.deliveryFee}</span>
                </div>
              )}
              <div className="border-t border-espresso-100 pt-2.5 flex justify-between text-sm font-bold text-espresso-900">
                <span>Total Amount</span>
                <span className="text-base text-espresso-900">₹{order.pricing.total}</span>
              </div>
            </div>
          </div>

          {/* Delivery Details */}
          {order.orderType === 'DELIVERY' && order.deliveryAddress && (
            <div className="bg-white rounded-3xl border border-espresso-100 p-6 shadow-sm space-y-3">
              <h3 className="text-base font-bold text-espresso-900 border-b border-espresso-100 pb-3 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-espresso-600" />
                Delivery Address
              </h3>
              <div className="text-xs text-espresso-700 space-y-1">
                <div className="font-bold text-espresso-900">{order.deliveryAddress.fullName}</div>
                <div>{order.deliveryAddress.phone}</div>
                <div>{order.deliveryAddress.address}</div>
                <div>
                  {order.deliveryAddress.city}, {order.deliveryAddress.state} - {order.deliveryAddress.postalCode}
                </div>
                {order.deliveryAddress.deliveryInstructions && (
                  <div className="pt-2 text-espresso-500 italic">
                    Note: "{order.deliveryAddress.deliveryInstructions}"
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Cancellation Modal */}
      <Modal
        isOpen={isCancelModalOpen}
        onClose={() => setIsCancelModalOpen(false)}
        title="Cancel Order Confirmation"
      >
        <div className="space-y-4">
          <p className="text-sm text-espresso-700">
            Are you sure you want to cancel order <strong>#{order.orderNumber}</strong>?
          </p>

          {cancelError && (
            <div className="p-3 bg-red-50 text-red-700 text-xs rounded-lg">{cancelError}</div>
          )}

          <div>
            <label className="block text-xs font-semibold text-espresso-700 mb-1">
              Reason for Cancellation (Optional)
            </label>
            <textarea
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="e.g. Ordered by mistake, wrong delivery address..."
              className="w-full p-2.5 text-xs border border-espresso-200 rounded-lg focus:ring-2 focus:ring-espresso-500 focus:outline-none"
              rows={3}
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" size="sm" onClick={() => setIsCancelModalOpen(false)}>
              Keep Order
            </Button>
            <Button
              variant="danger"
              size="sm"
              isLoading={cancelOrderMutation.isPending}
              onClick={handleConfirmCancel}
            >
              Confirm Cancel
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
