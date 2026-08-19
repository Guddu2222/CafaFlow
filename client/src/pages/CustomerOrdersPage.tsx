import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Clock, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { useCustomerOrders } from '../hooks/useOrders';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Skeleton } from '../components/ui/Skeleton';

const getStatusBadgeVariant = (status: string) => {
  switch (status) {
    case 'PENDING':
      return 'warning';
    case 'CONFIRMED':
      return 'info';
    case 'PREPARING':
      return 'primary';
    case 'READY':
      return 'success';
    case 'COMPLETED':
      return 'default';
    case 'CANCELLED':
      return 'danger';
    default:
      return 'default';
  }
};

export const CustomerOrdersPage: React.FC = () => {
  const [page, setPage] = useState(1);
  const { data, isLoading, isError, refetch } = useCustomerOrders(page, 10);

  const orders = data?.orders || [];
  const pagination = data?.pagination || { page: 1, totalPages: 1, hasNextPage: false, hasPreviousPage: false };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="border-b border-espresso-100 pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-espresso-900 flex items-center gap-3">
            <Clock className="w-8 h-8 text-espresso-600" />
            Your Order History
          </h1>
          <p className="text-espresso-600 mt-1">
            Track active orders and view receipt details from past visits.
          </p>
        </div>

        <Link to="/menu">
          <Button variant="outline" size="sm">
            Explore Menu
          </Button>
        </Link>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="space-y-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-24 w-full rounded-2xl" />
          ))}
        </div>
      ) : isError ? (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-8 text-center space-y-3 max-w-lg mx-auto">
          <p className="text-red-700 font-medium">Failed to load your order history.</p>
          <Button onClick={() => refetch()} variant="outline" size="sm">
            Try Again
          </Button>
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-white rounded-3xl border border-espresso-100 p-12 text-center max-w-lg mx-auto shadow-sm space-y-4">
          <div className="w-16 h-16 bg-espresso-50 rounded-full flex items-center justify-center mx-auto text-espresso-600">
            <ShoppingBag className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-espresso-900">No orders placed yet</h3>
          <p className="text-sm text-espresso-600">
            You haven't placed any orders with us. Explore our menu to treat yourself today!
          </p>
          <Link to="/menu" className="inline-block pt-2">
            <Button variant="primary">Browse Menu</Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order._id}
              className="bg-white rounded-2xl border border-espresso-100 p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 flex-1">
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="font-mono text-base font-extrabold text-espresso-900">
                    #{order.orderNumber}
                  </span>
                  <Badge variant={getStatusBadgeVariant(order.status) as any}>{order.status}</Badge>
                  <span className="text-xs px-2 py-0.5 rounded bg-espresso-50 font-semibold text-espresso-700">
                    {order.orderType}
                  </span>
                </div>

                <div className="text-xs text-espresso-500">
                  Placed on {new Date(order.createdAt).toLocaleString()}
                </div>

                <div className="text-xs text-espresso-700">
                  <span className="font-semibold">{order.items.length} item(s): </span>
                  {order.items.map((it) => `${it.quantity}× ${it.name}`).join(', ')}
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-4 pt-3 sm:pt-0 border-t sm:border-t-0 border-espresso-100">
                <div className="text-right">
                  <div className="text-xs text-espresso-500">Total</div>
                  <div className="text-lg font-extrabold text-espresso-900">₹{order.pricing.total}</div>
                </div>

                <Link to={`/customer/orders/${order._id}`}>
                  <Button variant="outline" size="sm" className="flex items-center gap-1.5">
                    <span>View Details</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                </Link>
              </div>
            </div>
          ))}

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-espresso-100 pt-6">
              <Button
                variant="outline"
                size="sm"
                disabled={!pagination.hasPreviousPage}
                onClick={() => setPage(page - 1)}
              >
                <ChevronLeft className="w-4 h-4 mr-1" />
                Previous
              </Button>
              <span className="text-xs font-semibold text-espresso-700">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={!pagination.hasNextPage}
                onClick={() => setPage(page + 1)}
              >
                Next
                <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
