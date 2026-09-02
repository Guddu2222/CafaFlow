import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { ShoppingBag, Truck, Store, Coffee, ShieldCheck, AlertCircle, CheckCircle2, MapPin, Loader2 } from 'lucide-react';
import { RootState } from '../store';
import { clearCart } from '../store/cartSlice';
import { useCreateOrder } from '../hooks/useOrders';
import { useCreatePaymentOrder, useVerifyPayment } from '../hooks/usePayments';
import { OrderType } from '../types';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useTableContext } from '../context/TableContext';

export const CheckoutPage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state: RootState) => state.auth);
  const { items } = useSelector((state: RootState) => state.cart);
  const { activeTable, clearTableContext } = useTableContext();

  const createOrderMutation = useCreateOrder();
  const createPaymentOrderMutation = useCreatePaymentOrder();
  const verifyPaymentMutation = useVerifyPayment();

  const [orderType, setOrderType] = useState<OrderType>(activeTable ? 'DINE_IN' : 'TAKEAWAY');
  const [notes, setNotes] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    if (activeTable) {
      setOrderType('DINE_IN');
    }
  }, [activeTable]);

  // Delivery Form State
  const [deliveryAddress, setDeliveryAddress] = useState({
    fullName: user?.name || '',
    phone: user?.phone || '',
    address: '',
    city: 'Mumbai',
    state: 'Maharashtra',
    postalCode: '',
    deliveryInstructions: '',
  });

  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const tax = Math.round(subtotal * 0.05 * 100) / 100;
  const deliveryFee = orderType === 'DELIVERY' ? 40 : 0;
  const total = subtotal + tax + deliveryFee;

  const isCheckoutBusy = isProcessing || createOrderMutation.isPending || createPaymentOrderMutation.isPending || verifyPaymentMutation.isPending;

  if (items.length === 0 && !isCheckoutBusy) {
    return (
      <div className="max-w-lg mx-auto py-16 px-4 text-center space-y-6">
        <ShoppingBag className="w-12 h-12 text-espresso-400 mx-auto" />
        <h2 className="text-2xl font-bold text-espresso-900">Your cart is empty</h2>
        <p className="text-espresso-600">Please add items to your cart before proceeding to checkout.</p>
        <Link to="/menu">
          <Button variant="primary">Return to Menu</Button>
        </Link>
      </div>
    );
  }

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (orderType === 'DELIVERY') {
      if (!deliveryAddress.fullName || !deliveryAddress.phone || !deliveryAddress.address || !deliveryAddress.postalCode) {
        setErrorMessage('Please fill in all required delivery address fields.');
        return;
      }
    }

    setIsProcessing(true);

    try {
      const orderPayload: any = {
        orderType,
        notes,
        publicTableToken: activeTable ? activeTable.publicToken : undefined,
        tableId: activeTable ? activeTable.id : undefined,
        items: items.map((item) => ({
          menuItemId: item.menuItemId,
          quantity: item.quantity,
          selectedCustomizations: item.selectedCustomizations.map((c) => ({
            groupName: c.groupName,
            optionName: c.optionName,
          })),
        })),
        deliveryAddress: orderType === 'DELIVERY' ? deliveryAddress : undefined,
      };

      const result = await createOrderMutation.mutateAsync(orderPayload);
      if (result.data) {
        const orderId = result.data._id;

        // Step 2: Create Payment Order
        const paymentOrderRes = await createPaymentOrderMutation.mutateAsync(orderId);
        if (paymentOrderRes.data) {
          const { providerOrderId } = paymentOrderRes.data;

          // Step 3: Verify Payment (Simulated / Sandbox signature verification)
          const mockPaymentId = `pay_rzp_${Date.now()}_${Math.floor(1000 + Math.random() * 9000)}`;
          const mockSignature = `valid_signature_${Date.now()}`;

          await verifyPaymentMutation.mutateAsync({
            orderId,
            providerOrderId,
            providerPaymentId: mockPaymentId,
            signature: mockSignature,
          });

          // Step 4: Clear cart & table context ONLY after successful payment verification
          dispatch(clearCart());
          clearTableContext();
          navigate(`/payment/${orderId}/success`);
        }
      }
    } catch (err: any) {
      setIsProcessing(false);
      setErrorMessage(
        err.message || 'Failed to place order and process payment. Please review your details and try again.'
      );
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="border-b border-espresso-100 pb-6">
        <h1 className="text-3xl font-serif font-bold text-espresso-900">Order Checkout</h1>
        <p className="text-espresso-600 mt-1">
          Complete your contact details and order preferences.
        </p>
      </div>

      {activeTable && (
        <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <MapPin className="w-5 h-5 text-amber-500 flex-shrink-0" />
            <div>
              <div className="font-bold text-sm text-espresso-900">
                Dine-In QR Order — Table {activeTable.tableNumber}
              </div>
              <div className="text-xs text-espresso-600">
                Your order is bound to Table {activeTable.tableNumber} ({activeTable.location.toLowerCase()})
              </div>
            </div>
          </div>
          <span className="text-xs font-bold px-3 py-1 bg-amber-500 text-slate-950 rounded-full">
            Dine In
          </span>
        </div>
      )}

      {errorMessage && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm flex items-center gap-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmitOrder} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column — Order Configuration */}
        <div className="lg:col-span-2 space-y-6">
          {/* 1. Contact Information */}
          <div className="bg-white rounded-2xl border border-espresso-100 p-6 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-espresso-900 flex items-center gap-2 border-b border-espresso-100 pb-3">
              <ShieldCheck className="w-5 h-5 text-espresso-600" />
              1. Customer Information
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-espresso-700 mb-1">Full Name</label>
                <div className="p-2.5 bg-espresso-50/60 rounded-lg text-sm text-espresso-900 border border-espresso-100">
                  {user?.name || 'Guest User'}
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-espresso-700 mb-1">Email Address</label>
                <div className="p-2.5 bg-espresso-50/60 rounded-lg text-sm text-espresso-900 border border-espresso-100">
                  {user?.email || 'N/A'}
                </div>
              </div>
            </div>
          </div>

          {/* 2. Order Type Selection */}
          <div className="bg-white rounded-2xl border border-espresso-100 p-6 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-espresso-900 border-b border-espresso-100 pb-3">
              2. Order Type
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Takeaway */}
              <button
                type="button"
                onClick={() => !activeTable && setOrderType('TAKEAWAY')}
                disabled={!!activeTable}
                className={`p-4 rounded-xl border text-left flex flex-col justify-between transition-all ${
                  orderType === 'TAKEAWAY'
                    ? 'border-espresso-900 bg-espresso-900 text-white shadow-md'
                    : 'border-espresso-200 bg-white text-espresso-900 hover:border-espresso-400'
                } ${activeTable ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <Store className="w-6 h-6 mb-2" />
                <div>
                  <div className="font-bold text-sm">Takeaway</div>
                  <div className="text-xs opacity-80 mt-0.5">Pick up at café counter</div>
                </div>
              </button>

              {/* Delivery */}
              <button
                type="button"
                onClick={() => !activeTable && setOrderType('DELIVERY')}
                disabled={!!activeTable}
                className={`p-4 rounded-xl border text-left flex flex-col justify-between transition-all ${
                  orderType === 'DELIVERY'
                    ? 'border-espresso-900 bg-espresso-900 text-white shadow-md'
                    : 'border-espresso-200 bg-white text-espresso-900 hover:border-espresso-400'
                } ${activeTable ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <Truck className="w-6 h-6 mb-2" />
                <div>
                  <div className="font-bold text-sm">Delivery</div>
                  <div className="text-xs opacity-80 mt-0.5">Delivered to your doorstep (+₹40)</div>
                </div>
              </button>

              {/* Dine In */}
              <button
                type="button"
                onClick={() => setOrderType('DINE_IN')}
                className={`p-4 rounded-xl border text-left flex flex-col justify-between transition-all ${
                  orderType === 'DINE_IN'
                    ? 'border-espresso-900 bg-espresso-900 text-white shadow-md'
                    : 'border-espresso-200 bg-white text-espresso-900 hover:border-espresso-400'
                }`}
              >
                <Coffee className="w-6 h-6 mb-2" />
                <div>
                  <div className="font-bold text-sm">Dine In</div>
                  <div className="text-[10px] opacity-80 mt-0.5">
                    {activeTable ? `Bound to Table ${activeTable.tableNumber}` : 'Dine in at table'}
                  </div>
                </div>
              </button>
            </div>

            {orderType === 'DINE_IN' && !activeTable && (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-800 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0" />
                <span>Scan a table QR code or present your order number at counter for dine in.</span>
              </div>
            )}
          </div>

          {/* 3. Delivery Address (conditional) */}
          {orderType === 'DELIVERY' && (
            <div className="bg-white rounded-2xl border border-espresso-100 p-6 shadow-sm space-y-4">
              <h3 className="text-base font-bold text-espresso-900 border-b border-espresso-100 pb-3">
                3. Delivery Address
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Full Name *"
                  value={deliveryAddress.fullName}
                  onChange={(e) => setDeliveryAddress({ ...deliveryAddress, fullName: e.target.value })}
                  placeholder="Recipient Name"
                  required
                />
                <Input
                  label="Phone Number *"
                  value={deliveryAddress.phone}
                  onChange={(e) => setDeliveryAddress({ ...deliveryAddress, phone: e.target.value })}
                  placeholder="+91 98765 43210"
                  required
                />
                <div className="sm:col-span-2">
                  <Input
                    label="Street Address *"
                    value={deliveryAddress.address}
                    onChange={(e) => setDeliveryAddress({ ...deliveryAddress, address: e.target.value })}
                    placeholder="House/Flat No., Street, Landmark"
                    required
                  />
                </div>
                <Input
                  label="City *"
                  value={deliveryAddress.city}
                  onChange={(e) => setDeliveryAddress({ ...deliveryAddress, city: e.target.value })}
                  required
                />
                <Input
                  label="Postal Code *"
                  value={deliveryAddress.postalCode}
                  onChange={(e) => setDeliveryAddress({ ...deliveryAddress, postalCode: e.target.value })}
                  placeholder="400001"
                  required
                />
                <div className="sm:col-span-2">
                  <Input
                    label="Delivery Instructions (Optional)"
                    value={deliveryAddress.deliveryInstructions}
                    onChange={(e) =>
                      setDeliveryAddress({ ...deliveryAddress, deliveryInstructions: e.target.value })
                    }
                    placeholder="e.g. Leave with security guard"
                  />
                </div>
              </div>
            </div>
          )}

          {/* 4. Special Instructions */}
          <div className="bg-white rounded-2xl border border-espresso-100 p-6 shadow-sm space-y-3">
            <label className="block text-sm font-bold text-espresso-900">
              Special Order Instructions (Optional)
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Extra hot, less sugar, or preparation preferences..."
              className="w-full p-3 text-sm border border-espresso-200 rounded-xl focus:ring-2 focus:ring-espresso-500 focus:outline-none"
              rows={3}
            />
          </div>
        </div>

        {/* Right Column — Order Review & Confirmation */}
        <div>
          <div className="bg-white rounded-2xl border border-espresso-100 p-6 shadow-sm space-y-6 sticky top-6">
            <h3 className="text-lg font-bold text-espresso-900 border-b border-espresso-100 pb-3">
              Order Review
            </h3>

            {/* Items Mini List */}
            <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item.cartItemId} className="flex items-center justify-between text-xs py-1">
                  <div className="min-w-0 pr-2">
                    <span className="font-bold text-espresso-900">{item.quantity}× </span>
                    <span className="text-espresso-800 font-medium">{item.name}</span>
                    {item.selectedCustomizations.length > 0 && (
                      <div className="text-[10px] text-espresso-500 truncate">
                        {item.selectedCustomizations.map((c) => c.optionName).join(', ')}
                      </div>
                    )}
                  </div>
                  <span className="font-bold text-espresso-900">₹{item.unitPrice * item.quantity}</span>
                </div>
              ))}
            </div>

            {/* Pricing Totals */}
            <div className="border-t border-espresso-100 pt-4 space-y-2 text-sm text-espresso-700">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-bold text-espresso-900">₹{subtotal}</span>
              </div>
              <div className="flex justify-between">
                <span>GST (5%)</span>
                <span className="font-bold text-espresso-900">₹{tax}</span>
              </div>
              {orderType === 'DELIVERY' && (
                <div className="flex justify-between">
                  <span>Delivery Fee</span>
                  <span className="font-bold text-espresso-900">₹{deliveryFee}</span>
                </div>
              )}
              <div className="border-t border-espresso-100 pt-3 flex justify-between text-base font-extrabold text-espresso-900">
                <span>Total Payable</span>
                <span className="text-xl">₹{total}</span>
              </div>
            </div>

            {/* Place Order & Pay CTA */}
            <Button
              type="submit"
              isLoading={isCheckoutBusy}
              disabled={isCheckoutBusy}
              variant="primary"
              size="lg"
              className="w-full py-3.5 text-base flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="w-5 h-5" />
              <span>{isCheckoutBusy ? 'Processing Payment...' : `Pay ₹${total}`}</span>
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
};
