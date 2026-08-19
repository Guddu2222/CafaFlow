import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle2, FileText, ArrowRight, ShoppingBag } from 'lucide-react';
import { useOrderDetails } from '../hooks/useOrders';
import { Button } from '../components/ui/Button';
import { Skeleton } from '../components/ui/Skeleton';

export const PaymentSuccessPage: React.FC = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const { data: order, isLoading } = useOrderDetails(orderId || '');

  if (isLoading) {
    return (
      <div className="max-w-lg mx-auto py-16 px-4 text-center space-y-4">
        <Skeleton className="w-16 h-16 rounded-full mx-auto" />
        <Skeleton className="h-8 w-48 mx-auto" />
        <Skeleton className="h-4 w-64 mx-auto" />
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-16 space-y-8">
      <div className="bg-white rounded-3xl border border-espresso-100 p-8 text-center shadow-sm space-y-6">
        <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mx-auto text-emerald-600">
          <CheckCircle2 className="w-12 h-12" />
        </div>

        <div>
          <h1 className="text-2xl font-serif font-bold text-espresso-900">Payment Successful!</h1>
          <p className="text-sm text-espresso-600 mt-1">
            Your payment has been verified and your order is confirmed.
          </p>
        </div>

        {order && (
          <div className="bg-espresso-50/70 rounded-2xl p-5 border border-espresso-100 text-left space-y-2 text-xs text-espresso-800">
            <div className="flex justify-between">
              <span className="text-espresso-500">Order Number:</span>
              <span className="font-mono font-bold text-espresso-900">#{order.orderNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-espresso-500">Total Paid:</span>
              <span className="font-bold text-espresso-900">₹{order.pricing.total}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-espresso-500">Payment Status:</span>
              <span className="font-bold text-emerald-600">VERIFIED (PAID)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-espresso-500">Order Type:</span>
              <span className="font-semibold text-espresso-900">{order.orderType}</span>
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          {order && (
            <Link to={`/customer/orders/${order._id}`} className="w-full sm:w-auto">
              <Button variant="primary" size="lg" className="w-full flex items-center justify-center gap-2">
                <ShoppingBag className="w-4 h-4" />
                View Order Details
              </Button>
            </Link>
          )}

          {order && (
            <Link to={`/customer/orders/${order._id}/invoice`} className="w-full sm:w-auto">
              <Button variant="outline" size="lg" className="w-full flex items-center justify-center gap-2">
                <FileText className="w-4 h-4" />
                Tax Invoice
              </Button>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};
