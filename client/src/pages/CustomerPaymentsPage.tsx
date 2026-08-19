import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CreditCard, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { useCustomerPayments } from '../hooks/usePayments';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Skeleton } from '../components/ui/Skeleton';

const getStatusBadgeVariant = (status: string) => {
  switch (status) {
    case 'PAID':
      return 'success';
    case 'PENDING':
    case 'PROCESSING':
      return 'warning';
    case 'FAILED':
      return 'danger';
    case 'REFUNDED':
      return 'info';
    default:
      return 'default';
  }
};

export const CustomerPaymentsPage: React.FC = () => {
  const [page, setPage] = useState(1);
  const { data, isLoading, isError, refetch } = useCustomerPayments(page, 10);

  const payments = data?.payments || [];
  const pagination = data?.pagination || { page: 1, totalPages: 1, hasNextPage: false, hasPreviousPage: false };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="border-b border-espresso-100 pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-espresso-900 flex items-center gap-3">
            <CreditCard className="w-8 h-8 text-espresso-600" />
            Payment History
          </h1>
          <p className="text-espresso-600 mt-1">
            Review transaction receipts, payment methods, and downloadable invoices.
          </p>
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="space-y-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-20 w-full rounded-2xl" />
          ))}
        </div>
      ) : isError ? (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-8 text-center space-y-3 max-w-lg mx-auto">
          <p className="text-red-700 font-medium">Failed to load payment history.</p>
          <Button onClick={() => refetch()} variant="outline" size="sm">
            Try Again
          </Button>
        </div>
      ) : payments.length === 0 ? (
        <div className="bg-white rounded-3xl border border-espresso-100 p-12 text-center max-w-lg mx-auto shadow-sm space-y-4">
          <div className="w-16 h-16 bg-espresso-50 rounded-full flex items-center justify-center mx-auto text-espresso-600">
            <CreditCard className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-espresso-900">No payment transactions yet</h3>
          <p className="text-sm text-espresso-600">
            Once you complete orders online, your verified payment receipts will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {payments.map((payment) => (
            <div
              key={payment._id}
              className="bg-white rounded-2xl border border-espresso-100 p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 flex-1">
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="font-mono text-xs font-bold text-espresso-600">
                    ID: {payment.providerOrderId || payment._id}
                  </span>
                  <Badge variant={getStatusBadgeVariant(payment.status) as any}>{payment.status}</Badge>
                  <span className="text-xs px-2 py-0.5 rounded bg-espresso-50 font-semibold text-espresso-700">
                    {payment.provider}
                  </span>
                </div>

                <div className="text-xs text-espresso-500">
                  Transaction Date: {new Date(payment.createdAt).toLocaleString()}
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-4 pt-3 sm:pt-0 border-t sm:border-t-0 border-espresso-100">
                <div className="text-right">
                  <div className="text-xs text-espresso-500">Amount</div>
                  <div className="text-lg font-extrabold text-espresso-900">₹{payment.amount}</div>
                </div>

                {payment.orderId && (
                  <Link to={`/customer/orders/${payment.orderId._id || payment.orderId}/invoice`}>
                    <Button variant="outline" size="sm" className="flex items-center gap-1.5">
                      <span>View Invoice</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Button>
                  </Link>
                )}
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
