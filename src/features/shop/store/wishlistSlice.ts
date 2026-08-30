import { createSlice, PayloadAction, createSelector } from '@reduxjs/toolkit';
import { Product } from '../../../mocks/generators/productGenerator';

export interface WishlistState {
  items: Record<string, Product>; // Normalized by productId
}

const initialState: WishlistState = {
  items: {},
};

export const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState,
  reducers: {
    toggleWishlist: (state, action: PayloadAction<Product>) => {
      const product = action.payload;
      if (state.items[product.id]) {
        delete state.items[product.id];
      } else {
        state.items[product.id] = product;
      }
    },
    removeFromWishlist: (state, action: PayloadAction<string>) => {
      delete state.items[action.payload];
    },
    clearWishlist: (state) => {
      state.items = {};
    },
  },
});

export const { toggleWishlist, removeFromWishlist, clearWishlist } = wishlistSlice.actions;

// Selectors
interface RootStateWithWishlist {
  wishlist: WishlistState;
}

export const selectWishlistMap = (state: RootStateWithWishlist) => state.wishlist.items;

export const selectWishlistList = createSelector(
  [selectWishlistMap],
  (itemsMap): Product[] => Object.values(itemsMap)
);

export const selectWishlistCount = createSelector(
  [selectWishlistList],
  (items): number => items.length
);

export const selectIsProductInWishlist = (productId: string) => (state: RootStateWithWishlist): boolean => {
  return Boolean(state.wishlist.items[productId]);
};

export default wishlistSlice.reducer;
