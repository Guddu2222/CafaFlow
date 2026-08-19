import React from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { XCircle, RefreshCw, ShoppingBag } from 'lucide-react';
import { useOrderDetails } from '../hooks/useOrders';
import { useRetryPayment } from '../hooks/usePayments';
import { Button } from '../components/ui/Button';

export const PaymentFailedPage: React.FC = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const { data: order } = useOrderDetails(orderId || '');
  const retryMutation = useRetryPayment();

  const handleRetry = async () => {
    if (!orderId) return;
    try {
      await retryMutation.mutateAsync(orderId);
      navigate(`/checkout`);
    } catch (_err) {
      // handled
    }
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-16 space-y-8">
      <div className="bg-white rounded-3xl border border-espresso-100 p-8 text-center shadow-sm space-y-6">
        <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto text-red-600">
          <XCircle className="w-12 h-12" />
        </div>

        <div>
          <h1 className="text-2xl font-serif font-bold text-espresso-900">Payment Could Not Be Completed</h1>
          <p className="text-sm text-espresso-600 mt-1">
            Your transaction was declined or interrupted. Don't worry, your order items remain saved.
          </p>
        </div>

        {order && (
          <div className="bg-red-50/50 rounded-2xl p-4 border border-red-100 text-left space-y-1 text-xs text-red-800">
            <div className="flex justify-between">
              <span>Order Number:</span>
              <span className="font-mono font-bold">#{order.orderNumber}</span>
            </div>
            <div className="flex justify-between">
              <span>Amount Due:</span>
              <span className="font-bold">₹{order.pricing.total}</span>
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Button
            onClick={handleRetry}
            isLoading={retryMutation.isPending}
            variant="primary"
            size="lg"
            className="w-full sm:w-auto flex items-center justify-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Try Payment Again
          </Button>

          {order && (
            <Link to={`/customer/orders/${order._id}`} className="w-full sm:w-auto">
              <Button variant="outline" size="lg" className="w-full flex items-center justify-center gap-2">
                <ShoppingBag className="w-4 h-4" />
                View Order
              </Button>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};
