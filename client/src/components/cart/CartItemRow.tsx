import React from 'react';
import { Plus, Minus, Trash2 } from 'lucide-react';
import { CartItem } from '../../types';
import { useDispatch } from 'react-redux';
import { updateQuantity, removeFromCart } from '../../store/cartSlice';

interface CartItemRowProps {
  item: CartItem;
}

export const CartItemRow: React.FC<CartItemRowProps> = ({ item }) => {
  const dispatch = useDispatch();

  const handleIncrease = () => {
    dispatch(updateQuantity({ cartItemId: item.cartItemId, quantity: item.quantity + 1 }));
  };

  const handleDecrease = () => {
    if (item.quantity > 1) {
      dispatch(updateQuantity({ cartItemId: item.cartItemId, quantity: item.quantity - 1 }));
    } else {
      dispatch(removeFromCart(item.cartItemId));
    }
  };

  const handleRemove = () => {
    dispatch(removeFromCart(item.cartItemId));
  };

  const itemTotal = item.unitPrice * item.quantity;

  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 bg-white rounded-xl border border-espresso-100 shadow-sm gap-4">
      {/* Item Info */}
      <div className="flex items-center space-x-4 flex-1 min-w-0">
        <img
          src={item.image || 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&q=80&w=200'}
          alt={item.name}
          className="w-16 h-16 rounded-lg object-cover flex-shrink-0 border border-espresso-100"
        />
        <div className="min-w-0 flex-1">
          <h4 className="text-base font-bold text-espresso-900 truncate">{item.name}</h4>
          
          {/* Customization Pills */}
          {item.selectedCustomizations && item.selectedCustomizations.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-1">
              {item.selectedCustomizations.map((c, i) => (
                <span
                  key={i}
                  className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-espresso-50 text-espresso-700 border border-espresso-100"
                >
                  {c.groupName}: {c.optionName}
                  {c.priceModifier > 0 && ` (+₹${c.priceModifier})`}
                </span>
              ))}
            </div>
          )}

          <div className="text-xs text-espresso-600 mt-1">
            Unit Price: <span className="font-semibold text-espresso-800">₹{item.unitPrice}</span>
          </div>
        </div>
      </div>

      {/* Quantity & Controls */}
      <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-4 pt-2 sm:pt-0 border-t sm:border-t-0 border-espresso-100">
        <div className="flex items-center border border-espresso-200 rounded-lg bg-espresso-50/50">
          <button
            onClick={handleDecrease}
            className="p-1.5 text-espresso-600 hover:text-espresso-900 hover:bg-espresso-100 rounded-l-lg transition-colors"
            title="Decrease quantity"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <span className="px-3 text-xs font-bold text-espresso-900 min-w-[2rem] text-center">
            {item.quantity}
          </span>
          <button
            onClick={handleIncrease}
            className="p-1.5 text-espresso-600 hover:text-espresso-900 hover:bg-espresso-100 rounded-r-lg transition-colors"
            title="Increase quantity"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="text-right min-w-[4.5rem]">
          <div className="text-sm font-bold text-espresso-900">₹{itemTotal}</div>
        </div>

        <button
          onClick={handleRemove}
          className="p-1.5 text-cream-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          title="Remove item"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
