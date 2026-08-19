import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { CartItem, SelectedCustomization } from '../types';

export interface CartState {
  items: CartItem[];
  totalItemCount: number;
}

const CART_STORAGE_KEY = 'cafeflow_cart';

const loadCartFromStorage = (): CartItem[] => {
  try {
    const stored = localStorage.getItem(CART_STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (_err) {
    // Ignore invalid storage
  }
  return [];
};

const saveCartToStorage = (items: CartItem[]) => {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  } catch (_err) {
    // Ignore storage write errors
  }
};

export const generateCartItemId = (
  menuItemId: string,
  selectedCustomizations: SelectedCustomization[] = []
): string => {
  const sortedCustomizations = [...selectedCustomizations]
    .sort((a, b) => a.groupName.localeCompare(b.groupName))
    .map((c) => `${c.groupName}:${c.optionName}`)
    .join('|');
  return `${menuItemId}_${sortedCustomizations}`;
};

const initialItems = loadCartFromStorage();
const initialTotalCount = initialItems.reduce((sum, item) => sum + item.quantity, 0);

const initialState: CartState = {
  items: initialItems,
  totalItemCount: initialTotalCount,
};

export const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: (
      state,
      action: PayloadAction<{
        menuItemId: string;
        name: string;
        image?: string;
        basePrice: number;
        quantity: number;
        selectedCustomizations: SelectedCustomization[];
      }>
    ) => {
      const { menuItemId, name, image, basePrice, quantity, selectedCustomizations } = action.payload;

      const extraPrice = selectedCustomizations.reduce((acc, c) => acc + c.priceModifier, 0);
      const unitPrice = basePrice + extraPrice;
      const cartItemId = generateCartItemId(menuItemId, selectedCustomizations);

      const existingIndex = state.items.findIndex((item) => item.cartItemId === cartItemId);

      if (existingIndex >= 0) {
        state.items[existingIndex].quantity += quantity;
      } else {
        state.items.push({
          cartItemId,
          menuItemId,
          name,
          image,
          basePrice,
          unitPrice,
          quantity,
          selectedCustomizations,
        });
      }

      state.totalItemCount = state.items.reduce((sum, item) => sum + item.quantity, 0);
      saveCartToStorage(state.items);
    },

    removeFromCart: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter((item) => item.cartItemId !== action.payload);
      state.totalItemCount = state.items.reduce((sum, item) => sum + item.quantity, 0);
      saveCartToStorage(state.items);
    },

    updateQuantity: (state, action: PayloadAction<{ cartItemId: string; quantity: number }>) => {
      const { cartItemId, quantity } = action.payload;
      const targetItem = state.items.find((item) => item.cartItemId === cartItemId);

      if (targetItem) {
        if (quantity <= 0) {
          state.items = state.items.filter((item) => item.cartItemId !== cartItemId);
        } else {
          targetItem.quantity = Math.min(20, quantity);
        }
      }

      state.totalItemCount = state.items.reduce((sum, item) => sum + item.quantity, 0);
      saveCartToStorage(state.items);
    },

    clearCart: (state) => {
      state.items = [];
      state.totalItemCount = 0;
      saveCartToStorage([]);
    },
  },
});

export const { addToCart, removeFromCart, updateQuantity, clearCart } = cartSlice.actions;
export default cartSlice.reducer;
