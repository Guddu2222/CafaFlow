import React, { useState } from 'react';
import { Search, Filter, RefreshCw, Eye, Edit, ChevronLeft, ChevronRight, CheckCircle } from 'lucide-react';
import { useAdminOrders, useUpdateOrderStatus } from '../../hooks/useOrders';
import { OrderStatus, OrderType, Order } from '../../types';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { Skeleton } from '../../components/ui/Skeleton';

const getStatusBadgeVariant = (status: OrderStatus) => {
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

export const AdminOrdersPage: React.FC = () => {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<OrderStatus | ''>('');
  const [typeFilter, setTypeFilter] = useState<OrderType | ''>('');

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [targetStatus, setTargetStatus] = useState<OrderStatus>('CONFIRMED');
  const [actionError, setActionError] = useState<string | null>(null);

  const updateStatusMutation = useUpdateOrderStatus();

  const { data, isLoading, isError, refetch } = useAdminOrders({
    page,
    limit: 15,
    search: search.trim() || undefined,
    status: statusFilter || undefined,
    orderType: typeFilter || undefined,
  });

  const orders = data?.orders || [];
  const pagination = data?.pagination || { page: 1, totalPages: 1, hasNextPage: false, hasPreviousPage: false };

  const handleOpenStatusModal = (order: Order) => {
    setSelectedOrder(order);
    setActionError(null);

    // Default next logical status
    if (order.status === 'PENDING') setTargetStatus('CONFIRMED');
    else if (order.status === 'CONFIRMED') setTargetStatus('PREPARING');
    else if (order.status === 'PREPARING') setTargetStatus('READY');
    else if (order.status === 'READY') setTargetStatus('COMPLETED');
    else setTargetStatus('CANCELLED');

    setIsStatusModalOpen(true);
  };

  const handleUpdateStatus = async () => {
    if (!selectedOrder) return;
    setActionError(null);
    try {
      await updateStatusMutation.mutateAsync({ id: selectedOrder._id, status: targetStatus });
      setIsStatusModalOpen(false);
    } catch (err: any) {
      setActionError(err.response?.data?.message || 'Failed to update order status.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-bold text-espresso-900">Order Management</h1>
          <p className="text-sm text-espresso-600">
            Process customer orders, update workflow statuses, and monitor live café fulfillment.
          </p>
        </div>

        <Button variant="ghost" size="sm" onClick={() => refetch()} title="Refresh live orders">
          <RefreshCw className="w-4 h-4 mr-1.5" />
          Refresh
        </Button>
      </div>

      {/* Filters Bar */}
      <div className="bg-white p-4 rounded-2xl border border-espresso-100 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-espresso-400" />
          <Input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search order #, customer name or email..."
            className="pl-9 text-sm"
          />
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="flex items-center gap-1.5 min-w-[130px]">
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
              <option value="PENDING">Pending</option>
              <option value="CONFIRMED">Confirmed</option>
              <option value="PREPARING">Preparing</option>
              <option value="READY">Ready</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>

          <div className="min-w-[120px]">
            <select
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value as any);
                setPage(1);
              }}
              className="w-full text-xs p-2 bg-espresso-50/50 rounded-lg border border-espresso-200 font-medium text-espresso-900 focus:outline-none"
            >
              <option value="">All Types</option>
              <option value="TAKEAWAY">Takeaway</option>
              <option value="DELIVERY">Delivery</option>
              <option value="DINE_IN">Dine In</option>
            </select>
          </div>
        </div>
      </div>

      {/* Orders Table */}
      {isLoading ? (
        <div className="space-y-3">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-14 w-full rounded-xl" />
          ))}
        </div>
      ) : isError ? (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center text-red-700 text-sm">
          Failed to load orders. Please refresh or try again.
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-espresso-100 p-12 text-center text-espresso-600">
          No orders match the selected filters.
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-espresso-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-espresso-800">
              <thead className="bg-espresso-50/70 border-b border-espresso-100 text-espresso-700 font-semibold uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4">Order #</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Items</th>
                  <th className="py-3 px-4">Total</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-espresso-100">
                {orders.map((order) => (
                  <tr key={order._id} className="hover:bg-espresso-50/40 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-espresso-900">
                      #{order.orderNumber}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-espresso-900">{order.customerSnapshot.name}</div>
                      <div className="text-[11px] text-espresso-500">{order.customerSnapshot.email}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-espresso-50 border border-espresso-100">
                        {order.orderType}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-medium">
                      {order.items.length} item(s)
                    </td>
                    <td className="py-3.5 px-4 font-bold text-espresso-900">
                      ₹{order.pricing.total}
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge variant={getStatusBadgeVariant(order.status) as any}>{order.status}</Badge>
                    </td>
                    <td className="py-3.5 px-4 text-espresso-500 text-[11px]">
                      {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-2">
                      <button
                        onClick={() => {
                          setSelectedOrder(order);
                          setIsDetailsModalOpen(true);
                        }}
                        className="p-1.5 text-espresso-600 hover:text-espresso-900 hover:bg-espresso-100 rounded-lg transition-colors"
                        title="View details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleOpenStatusModal(order)}
                        className="p-1.5 text-espresso-600 hover:text-espresso-900 hover:bg-espresso-100 rounded-lg transition-colors"
                        title="Update status"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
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

      {/* Status Update Modal */}
      <Modal
        isOpen={isStatusModalOpen}
        onClose={() => setIsStatusModalOpen(false)}
        title={`Update Status for #${selectedOrder?.orderNumber}`}
      >
        <div className="space-y-4 text-xs">
          <p className="text-espresso-700">
            Current status is <strong className="text-espresso-900">{selectedOrder?.status}</strong>. Choose valid target status:
          </p>

          {actionError && (
            <div className="p-3 bg-red-50 text-red-700 rounded-lg">{actionError}</div>
          )}

          <div>
            <label className="block font-semibold text-espresso-700 mb-1">Target Status</label>
            <select
              value={targetStatus}
              onChange={(e) => setTargetStatus(e.target.value as OrderStatus)}
              className="w-full p-2.5 bg-espresso-50 rounded-lg border border-espresso-200 font-bold text-espresso-900 focus:outline-none"
            >
              <option value="CONFIRMED">CONFIRMED</option>
              <option value="PREPARING">PREPARING</option>
              <option value="READY">READY</option>
              <option value="COMPLETED">COMPLETED</option>
              <option value="CANCELLED">CANCELLED</option>
            </select>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" size="sm" onClick={() => setIsStatusModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              isLoading={updateStatusMutation.isPending}
              onClick={handleUpdateStatus}
            >
              Update Status
            </Button>
          </div>
        </div>
      </Modal>

      {/* Order Details Drawer Modal */}
      <Modal
        isOpen={isDetailsModalOpen}
        onClose={() => setIsDetailsModalOpen(false)}
        title={`Order Details #${selectedOrder?.orderNumber}`}
      >
        {selectedOrder && (
          <div className="space-y-4 text-xs">
            <div className="p-3 bg-espresso-50 rounded-xl space-y-1">
              <div className="font-bold text-espresso-900">{selectedOrder.customerSnapshot.name}</div>
              <div className="text-espresso-600">{selectedOrder.customerSnapshot.email}</div>
              {selectedOrder.customerSnapshot.phone && (
                <div className="text-espresso-600">Phone: {selectedOrder.customerSnapshot.phone}</div>
              )}
            </div>

            <div>
              <div className="font-bold text-espresso-900 border-b border-espresso-100 pb-1 mb-2">
                Item Breakdown
              </div>
              <div className="space-y-2">
                {selectedOrder.items.map((it, idx) => (
                  <div key={idx} className="flex justify-between items-center text-espresso-800">
                    <div>
                      <span className="font-bold">{it.quantity}×</span> {it.name}
                      {it.selectedCustomizations.length > 0 && (
                        <div className="text-[10px] text-espresso-500">
                          {it.selectedCustomizations.map((c) => `${c.groupName}: ${c.optionName}`).join(', ')}
                        </div>
                      )}
                    </div>
                    <span className="font-bold">₹{it.subtotal}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-espresso-100 pt-3 flex justify-between font-bold text-sm text-espresso-900">
              <span>Total Amount</span>
              <span>₹{selectedOrder.pricing.total}</span>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
