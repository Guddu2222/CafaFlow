import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { ShoppingBag, Trash2, ArrowLeft } from 'lucide-react';
import { RootState } from '../store';
import { clearCart } from '../store/cartSlice';
import { CartItemRow } from '../components/cart/CartItemRow';
import { CartSummary } from '../components/cart/CartSummary';
import { Button } from '../components/ui/Button';

export const CartPage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { items, totalItemCount } = useSelector((state: RootState) => state.cart);

  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  const handleClearCart = () => {
    if (window.confirm('Are you sure you want to clear your cart?')) {
      dispatch(clearCart());
    }
  };

  const handleProceedToCheckout = () => {
    navigate('/checkout');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-espresso-100 pb-6">
        <div>
          <h1 className="text-3xl font-serif font-bold text-espresso-900 flex items-center gap-3">
            <ShoppingBag className="w-8 h-8 text-espresso-600" />
            Your Shopping Cart
          </h1>
          <p className="text-espresso-600 mt-1">
            Review your customized café selections before checkout.
          </p>
        </div>

        {items.length > 0 && (
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={handleClearCart}
              className="text-red-600 hover:bg-red-50 border-red-200"
            >
              <Trash2 className="w-4 h-4 mr-1.5" />
              Clear Cart
            </Button>
            <Link to="/menu">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="w-4 h-4 mr-1.5" />
                Continue Shopping
              </Button>
            </Link>
          </div>
        )}
      </div>

      {/* Cart Content */}
      {items.length === 0 ? (
        <div className="bg-white rounded-3xl border border-espresso-100 p-12 text-center max-w-lg mx-auto shadow-sm space-y-6">
          <div className="w-20 h-20 bg-espresso-50 rounded-full flex items-center justify-center mx-auto text-espresso-600">
            <ShoppingBag className="w-10 h-10" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-espresso-900">Your cart is empty</h3>
            <p className="text-sm text-espresso-600 mt-2">
              Discover something delicious from our artisanal espresso bar and gourmet kitchen.
            </p>
          </div>
          <Link to="/menu" className="inline-block">
            <Button variant="primary" size="lg">
              Explore Today's Menu
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Items List */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between text-xs font-bold text-espresso-600 uppercase tracking-wider px-1">
              <span>Selected Items ({totalItemCount})</span>
              <span>Subtotal</span>
            </div>

            {items.map((item) => (
              <CartItemRow key={item.cartItemId} item={item} />
            ))}
          </div>

          {/* Cart Summary Sidebar */}
          <div>
            <CartSummary subtotal={subtotal} onCheckout={handleProceedToCheckout} />
          </div>
        </div>
      )}
    </div>
  );
};
