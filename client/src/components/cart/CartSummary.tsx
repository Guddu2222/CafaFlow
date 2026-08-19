import React from 'react';
import { ShoppingBag, ArrowRight } from 'lucide-react';
import { Button } from '../ui/Button';

interface CartSummaryProps {
  subtotal: number;
  orderType?: 'DINE_IN' | 'TAKEAWAY' | 'DELIVERY';
  onCheckout?: () => void;
  isLoading?: boolean;
  ctaText?: string;
}

export const CartSummary: React.FC<CartSummaryProps> = ({
  subtotal,
  orderType = 'TAKEAWAY',
  onCheckout,
  isLoading = false,
  ctaText = 'Proceed to Checkout',
}) => {
  const tax = Math.round(subtotal * 0.05 * 100) / 100; // 5% estimated GST
  const deliveryFee = orderType === 'DELIVERY' ? 40 : 0;
  const total = subtotal + tax + deliveryFee;

  return (
    <div className="bg-white rounded-2xl border border-espresso-100 p-6 shadow-sm space-y-4">
      <h3 className="text-lg font-bold text-espresso-900 border-b border-espresso-100 pb-3 flex items-center gap-2">
        <ShoppingBag className="w-5 h-5 text-espresso-600" />
        Order Summary
      </h3>

      <div className="space-y-2.5 text-sm text-espresso-700">
        <div className="flex justify-between">
          <span>Subtotal</span>
          <span className="font-semibold text-espresso-900">₹{subtotal}</span>
        </div>

        <div className="flex justify-between">
          <span>Estimated GST (5%)</span>
          <span className="font-semibold text-espresso-900">₹{tax}</span>
        </div>

        {orderType === 'DELIVERY' && (
          <div className="flex justify-between">
            <span>Delivery Fee</span>
            <span className="font-semibold text-espresso-900">₹{deliveryFee}</span>
          </div>
        )}

        <div className="border-t border-espresso-100 pt-3 flex justify-between text-base font-bold text-espresso-900">
          <span>Total</span>
          <span className="text-lg text-espresso-900">₹{total}</span>
        </div>
      </div>

      {onCheckout && (
        <Button
          onClick={onCheckout}
          disabled={isLoading || subtotal <= 0}
          isLoading={isLoading}
          className="w-full mt-4 flex items-center justify-center gap-2 py-3"
          variant="primary"
        >
          <span>{ctaText}</span>
          <ArrowRight className="w-4 h-4" />
        </Button>
      )}

      <p className="text-[11px] text-espresso-500 text-center">
        Final tax and delivery charges are calculated securely on order placement.
      </p>
    </div>
  );
};
