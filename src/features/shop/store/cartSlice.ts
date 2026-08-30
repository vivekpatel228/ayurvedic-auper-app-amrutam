import { createSlice, PayloadAction, createSelector } from '@reduxjs/toolkit';
import { Product } from '../../../mocks/generators/productGenerator';
import { calculateCartTotals } from '../../../core/utils/currencyUtils';
import { OrderConfirmation } from '../../../mocks/handlers/shopApiHandler';

export interface OrderItemSummary {
  title: string;
  quantity: number;
  image?: string;
  price: number;
}

export interface OrderRecord extends OrderConfirmation {
  items?: OrderItemSummary[];
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface CartState {
  items: Record<string, CartItem>; // Normalized by productId
  orders?: OrderRecord[];
}

const initialMockOrders: OrderRecord[] = [
  {
    orderId: 'AMR-ORD-98214',
    trackingNumber: 'DELHIVERY-AMR-98214',
    status: 'confirmed',
    itemsCount: 2,
    totalAmount: 1298,
    estimatedDeliveryDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
    placedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    items: [
      {
        title: 'Kuntal Care Herbal Hair Oil (200ml)',
        quantity: 1,
        image: 'https://images.unsplash.com/photo-1608248597359-2c091bcba3fb?w=400',
        price: 699,
      },
      {
        title: 'Bhringraj Ayurvedic Hair Therapy Spa (100g)',
        quantity: 1,
        image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=400',
        price: 599,
      },
    ],
  },
  {
    orderId: 'AMR-ORD-84102',
    trackingNumber: 'BLUEDART-AMR-84102',
    status: 'confirmed',
    itemsCount: 1,
    totalAmount: 890,
    estimatedDeliveryDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    placedAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
    items: [
      {
        title: 'Amrutam Nari Sondarya Malt (400g)',
        quantity: 1,
        image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400',
        price: 890,
      },
    ],
  },
];

const initialState: CartState = {
  items: {},
  orders: initialMockOrders,
};

export const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: (state, action: PayloadAction<{ product: Product; quantity?: number }>) => {
      const { product, quantity = 1 } = action.payload;
      const existing = state.items[product.id];
      const currentQty = existing ? existing.quantity : 0;
      const maxStock = product.stock || 1;
      const newQty = Math.min(maxStock, currentQty + quantity);

      if (newQty > 0) {
        state.items[product.id] = {
          product,
          quantity: newQty,
        };
      }
    },
    updateCartQuantity: (
      state,
      action: PayloadAction<{ productId: string; quantity: number }>
    ) => {
      const { productId, quantity } = action.payload;
      const existing = state.items[productId];
      if (existing) {
        if (quantity <= 0) {
          delete state.items[productId];
        } else {
          const maxStock = existing.product.stock || 1;
          existing.quantity = Math.min(maxStock, quantity);
        }
      }
    },
    removeFromCart: (state, action: PayloadAction<string>) => {
      delete state.items[action.payload];
    },
    clearCart: (state) => {
      state.items = {};
    },
    addOrder: (state, action: PayloadAction<OrderRecord>) => {
      if (!state.orders) {
        state.orders = [];
      }
      state.orders.unshift(action.payload);
    },
    clearOrders: (state) => {
      state.orders = [];
    },
  },
});

export const { addToCart, updateCartQuantity, removeFromCart, clearCart, addOrder, clearOrders } = cartSlice.actions;

// Selectors
interface RootStateWithCart {
  cart: CartState;
}

export const selectCartItemsMap = (state: RootStateWithCart) => state.cart.items;
export const selectOrdersList = (state: RootStateWithCart) => state.cart.orders || [];

export const selectCartItemsList = createSelector(
  [selectCartItemsMap],
  (itemsMap): CartItem[] => Object.values(itemsMap)
);

export const selectCartItemCount = createSelector(
  [selectCartItemsList],
  (items): number => items.reduce((total, item) => total + item.quantity, 0)
);

export const selectCartTotalsSummary = createSelector(
  [selectCartItemsList],
  (items) => {
    const formatted = items.map((i) => ({
      price: i.product.price,
      discountPercent: i.product.discount,
      quantity: i.quantity,
    }));
    return calculateCartTotals(formatted);
  }
);

export default cartSlice.reducer;
