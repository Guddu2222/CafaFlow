import React, { useState } from 'react';
import { Search, Filter, RefreshCw, Eye, RotateCcw, ChevronLeft, ChevronRight } from 'lucide-react';
import { useAdminPayments, useRefundPayment } from '../../hooks/usePayments';
import { PaymentStatus, Payment } from '../../types';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { Skeleton } from '../../components/ui/Skeleton';

const getStatusBadgeVariant = (status: PaymentStatus) => {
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

export const AdminPaymentsPage: React.FC = () => {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<PaymentStatus | ''>('');

  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [isRefundModalOpen, setIsRefundModalOpen] = useState(false);
  const [refundReason, setRefundReason] = useState('');
  const [refundError, setRefundError] = useState<string | null>(null);

  const refundMutation = useRefundPayment();

  const { data, isLoading, isError, refetch } = useAdminPayments({
    page,
    limit: 15,
    search: search.trim() || undefined,
    status: statusFilter || undefined,
  });

  const payments = data?.payments || [];
  const pagination = data?.pagination || { page: 1, totalPages: 1, hasNextPage: false, hasPreviousPage: false };

  const handleOpenRefundModal = (payment: Payment) => {
    setSelectedPayment(payment);
    setRefundReason('');
    setRefundError(null);
    setIsRefundModalOpen(true);
  };

  const handleConfirmRefund = async () => {
    if (!selectedPayment) return;
    setRefundError(null);
    try {
      await refundMutation.mutateAsync({
        paymentId: selectedPayment._id,
        reason: refundReason,
      });
      setIsRefundModalOpen(false);
    } catch (err: any) {
      setRefundError(err.response?.data?.message || 'Failed to process refund.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-bold text-espresso-900">Payment Audit & Transactions</h1>
          <p className="text-sm text-espresso-600">
            Monitor verified payment transactions, gateway orders, and process administrative refunds.
          </p>
        </div>

        <Button variant="ghost" size="sm" onClick={() => refetch()} title="Refresh payments">
          <RefreshCw className="w-4 h-4 mr-1.5" />
          Refresh
        </Button>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-2xl border border-espresso-100 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-espresso-400" />
          <Input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search provider order ID or customer..."
            className="pl-9 text-sm"
          />
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="flex items-center gap-1.5 min-w-[140px]">
            <Filter className="w-4 h-4 text-espresso-500" />
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as any);
                setPage(1);
              }}
              className="w-full text-xs p-2 bg-espresso-50/50 rounded-lg border border-espresso-200 font-medium text-espresso-900 focus:outline-none"
            >
              <option value="">All Statuses</option>
              <option value="PAID">Paid</option>
              <option value="PENDING">Pending</option>
              <option value="FAILED">Failed</option>
              <option value="REFUNDED">Refunded</option>
            </select>
          </div>
        </div>
      </div>

      {/* Payments Table */}
      {isLoading ? (
        <div className="space-y-3">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-14 w-full rounded-xl" />
          ))}
        </div>
      ) : isError ? (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center text-red-700 text-sm">
          Failed to load payment transactions. Please refresh or try again.
        </div>
      ) : payments.length === 0 ? (
        <div className="bg-white rounded-2xl border border-espresso-100 p-12 text-center text-espresso-600">
          No payment records match the selected filters.
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-espresso-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-espresso-800">
              <thead className="bg-espresso-50/70 border-b border-espresso-100 text-espresso-700 font-semibold uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4">Provider Ref ID</th>
                  <th className="py-3 px-4">Order Ref</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Provider</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-espresso-100">
                {payments.map((payment) => (
                  <tr key={payment._id} className="hover:bg-espresso-50/40 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-espresso-900">
                      {payment.providerPaymentId || payment.providerOrderId}
                    </td>
                    <td className="py-3.5 px-4 font-mono">
                      #{payment.orderId?.orderNumber || 'N/A'}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-espresso-900">
                        {payment.customerId?.name || 'Customer'}
                      </div>
                      <div className="text-[11px] text-espresso-500">
                        {payment.customerId?.email}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-semibold">{payment.provider}</td>
                    <td className="py-3.5 px-4 font-bold text-espresso-900">
                      ₹{payment.amount}
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge variant={getStatusBadgeVariant(payment.status) as any}>{payment.status}</Badge>
                    </td>
                    <td className="py-3.5 px-4 text-espresso-500 text-[11px]">
                      {new Date(payment.createdAt).toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-2">
                      <button
                        onClick={() => {
                          setSelectedPayment(payment);
                          setIsDetailsModalOpen(true);
                        }}
                        className="p-1.5 text-espresso-600 hover:text-espresso-900 hover:bg-espresso-100 rounded-lg transition-colors"
                        title="View details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      {payment.status === 'PAID' && (
                        <button
                          onClick={() => handleOpenRefundModal(payment)}
                          className="p-1.5 text-amber-600 hover:text-amber-800 hover:bg-amber-50 rounded-lg transition-colors"
                          title="Issue refund"
                        >
                          <RotateCcw className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="p-4 border-t border-espresso-100 flex items-center justify-between">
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

      {/* Payment Details Modal */}
      <Modal
        isOpen={isDetailsModalOpen}
        onClose={() => setIsDetailsModalOpen(false)}
        title="Payment Transaction Details"
      >
        {selectedPayment && (
          <div className="space-y-3 text-xs text-espresso-800">
            <div className="p-3 bg-espresso-50 rounded-xl space-y-1.5">
              <div className="flex justify-between">
                <span className="text-espresso-500">Provider:</span>
                <span className="font-bold">{selectedPayment.provider}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-espresso-500">Provider Order ID:</span>
                <span className="font-mono font-bold">{selectedPayment.providerOrderId}</span>
              </div>
              {selectedPayment.providerPaymentId && (
                <div className="flex justify-between">
                  <span className="text-espresso-500">Provider Payment ID:</span>
                  <span className="font-mono font-bold">{selectedPayment.providerPaymentId}</span>
                </div>
              )}
            </div>

            <div className="flex justify-between py-1 border-b border-espresso-100">
              <span className="text-espresso-500">Amount Paid:</span>
              <span className="font-bold text-sm text-espresso-900">₹{selectedPayment.amount}</span>
            </div>

            <div className="flex justify-between py-1 border-b border-espresso-100">
              <span className="text-espresso-500">Payment Status:</span>
              <Badge variant={getStatusBadgeVariant(selectedPayment.status) as any}>
                {selectedPayment.status}
              </Badge>
            </div>
          </div>
        )}
      </Modal>

      {/* Issue Refund Modal */}
      <Modal
        isOpen={isRefundModalOpen}
        onClose={() => setIsRefundModalOpen(false)}
        title="Issue Refund Confirmation"
      >
        <div className="space-y-4 text-xs">
          <p className="text-espresso-700">
            Are you sure you want to refund ₹{selectedPayment?.amount} for order{' '}
            <strong>#{selectedPayment?.orderId?.orderNumber}</strong>?
          </p>

          {refundError && (
            <div className="p-3 bg-red-50 text-red-700 rounded-lg">{refundError}</div>
          )}

          <div>
            <label className="block font-semibold text-espresso-700 mb-1">
              Refund Reason (Optional)
            </label>
            <textarea
              value={refundReason}
              onChange={(e) => setRefundReason(e.target.value)}
              placeholder="e.g. Customer order cancellation request..."
              className="w-full p-2.5 bg-espresso-50 rounded-lg border border-espresso-200 focus:outline-none"
              rows={3}
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" size="sm" onClick={() => setIsRefundModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              size="sm"
              isLoading={refundMutation.isPending}
              onClick={handleConfirmRefund}
            >
              Confirm Refund
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
