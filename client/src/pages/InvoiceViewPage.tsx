import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { Printer, ArrowLeft, FileText, CheckCircle2 } from 'lucide-react';
import { useInvoice } from '../hooks/usePayments';
import { Button } from '../components/ui/Button';
import { Skeleton } from '../components/ui/Skeleton';

export const InvoiceViewPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { data, isLoading, isError } = useInvoice(id || '');

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 space-y-6">
        <Skeleton className="h-10 w-48 rounded-xl" />
        <Skeleton className="h-96 w-full rounded-3xl" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="max-w-lg mx-auto py-16 px-4 text-center space-y-4">
        <FileText className="w-12 h-12 text-espresso-400 mx-auto" />
        <h2 className="text-2xl font-bold text-espresso-900">Invoice Unavailable</h2>
        <p className="text-espresso-600">The invoice for this order is not available or the order has not been paid yet.</p>
        <Link to="/customer/orders">
          <Button variant="primary">Return to Orders</Button>
        </Link>
      </div>
    );
  }

  const { invoice, order } = data;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Controls */}
      <div className="flex items-center justify-between print:hidden">
        <Link to={`/customer/orders/${order._id}`} className="inline-flex items-center text-xs font-semibold text-espresso-600 hover:text-espresso-900 transition-colors">
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back to Order Details
        </Link>

        <Button onClick={handlePrint} variant="outline" size="sm" className="flex items-center gap-2">
          <Printer className="w-4 h-4" />
          <span>Print / Save PDF</span>
        </Button>
      </div>

      {/* Printable Invoice Card */}
      <div className="bg-white rounded-3xl border border-espresso-200 p-8 sm:p-12 shadow-sm space-y-8 print:shadow-none print:border-none print:p-0">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-espresso-100 pb-6 gap-4">
          <div>
            <span className="font-display font-bold text-2xl text-espresso-900">CaféFlow</span>
            <p className="text-xs text-espresso-500 mt-1">Artisanal Café & Hospitality Platform</p>
          </div>
          <div className="text-left sm:text-right">
            <h1 className="text-xl font-bold text-espresso-900">OFFICIAL TAX INVOICE</h1>
            <p className="text-xs font-mono font-bold text-espresso-600 mt-0.5">#{invoice.invoiceNumber}</p>
          </div>
        </div>

        {/* Billed To Meta */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs text-espresso-700">
          <div className="space-y-1">
            <span className="font-bold text-espresso-900 uppercase tracking-wider text-[11px]">Billed To:</span>
            <div className="font-bold text-espresso-900 text-sm">{order.customerSnapshot.name}</div>
            <div>{order.customerSnapshot.email}</div>
            {order.customerSnapshot.phone && <div>{order.customerSnapshot.phone}</div>}
          </div>

          <div className="space-y-1 sm:text-right">
            <span className="font-bold text-espresso-900 uppercase tracking-wider text-[11px]">Invoice Details:</span>
            <div><span className="text-espresso-500">Order Reference:</span> <strong>#{order.orderNumber}</strong></div>
            <div><span className="text-espresso-500">Date Issued:</span> {new Date(invoice.issuedAt).toLocaleDateString()}</div>
            <div>
              <span className="text-espresso-500">Payment Status:</span>{' '}
              <span className="inline-flex items-center gap-1 font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                <CheckCircle2 className="w-3 h-3" /> PAID
              </span>
            </div>
          </div>
        </div>

        {/* Item Table */}
        <div className="border border-espresso-100 rounded-2xl overflow-hidden">
          <table className="w-full text-left text-xs text-espresso-800">
            <thead className="bg-espresso-50/70 border-b border-espresso-100 font-bold text-espresso-900 uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">Item Description</th>
                <th className="py-3 px-4">Qty</th>
                <th className="py-3 px-4">Unit Price</th>
                <th className="py-3 px-4 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-espresso-100">
              {order.items.map((item, i) => (
                <tr key={i}>
                  <td className="py-3 px-4">
                    <div className="font-bold text-espresso-900">{item.name}</div>
                    {item.selectedCustomizations && item.selectedCustomizations.length > 0 && (
                      <div className="text-[11px] text-espresso-500 mt-0.5">
                        {item.selectedCustomizations.map((c) => `${c.groupName}: ${c.optionName}`).join(', ')}
                      </div>
                    )}
                  </td>
                  <td className="py-3 px-4">{item.quantity}</td>
                  <td className="py-3 px-4">₹{item.unitPrice}</td>
                  <td className="py-3 px-4 text-right font-bold">₹{item.subtotal}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totals */}
        <div className="flex justify-end">
          <div className="w-72 space-y-2 text-xs text-espresso-700 border-t border-espresso-100 pt-4">
            <div className="flex justify-between">
              <span>Subtotal:</span>
              <span className="font-semibold text-espresso-900">₹{invoice.subtotal}</span>
            </div>
            <div className="flex justify-between">
              <span>GST Tax (5%):</span>
              <span className="font-semibold text-espresso-900">₹{invoice.tax}</span>
            </div>
            {order.pricing.deliveryFee > 0 && (
              <div className="flex justify-between">
                <span>Delivery Fee:</span>
                <span className="font-semibold text-espresso-900">₹{order.pricing.deliveryFee}</span>
              </div>
            )}
            <div className="border-t border-espresso-900 pt-2 flex justify-between text-base font-bold text-espresso-900">
              <span>Total Paid:</span>
              <span className="text-lg">₹{invoice.total}</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center text-[11px] text-espresso-500 border-t border-espresso-100 pt-6">
          Thank you for dining with CaféFlow. This is a computer-generated tax invoice.
        </div>
      </div>
    </div>
  );
};
