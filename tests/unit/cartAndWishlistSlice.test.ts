import cartReducer, {
  addToCart,
  updateCartQuantity,
  removeFromCart,
  clearCart,
  selectCartItemCount,
} from '../../src/features/shop/store/cartSlice';
import wishlistReducer, {
  toggleWishlist,
  clearWishlist,
} from '../../src/features/shop/store/wishlistSlice';
import { generateProductById } from '../../src/mocks/generators/productGenerator';

describe('Cart & Wishlist State Slices Unit Tests', () => {
  const mockProduct1 = generateProductById(1);
  const mockProduct2 = generateProductById(2);

  describe('Cart Slice', () => {
    it('adds product to cart with initial quantity', () => {
      const state = cartReducer({ items: {} }, addToCart({ product: mockProduct1, quantity: 2 }));
      expect(state.items[mockProduct1.id]).toBeDefined();
      expect(state.items[mockProduct1.id].quantity).toBe(2);
    });

    it('enforces maximum stock limits when incrementing quantity', () => {
      const productWithLowStock = { ...mockProduct1, stock: 3 };
      let state = cartReducer({ items: {} }, addToCart({ product: productWithLowStock, quantity: 2 }));
      state = cartReducer(state, addToCart({ product: productWithLowStock, quantity: 5 }));

      // Must be capped at max stock (3)
      expect(state.items[productWithLowStock.id].quantity).toBe(3);
    });

    it('updates quantity directly and deletes item if quantity is set to 0', () => {
      let state = cartReducer({ items: {} }, addToCart({ product: mockProduct1, quantity: 2 }));
      state = cartReducer(state, updateCartQuantity({ productId: mockProduct1.id, quantity: 1 }));
      expect(state.items[mockProduct1.id].quantity).toBe(1);

      state = cartReducer(state, updateCartQuantity({ productId: mockProduct1.id, quantity: 0 }));
      expect(state.items[mockProduct1.id]).toBeUndefined();
    });

    it('removes item from cart completely', () => {
      let state = cartReducer({ items: {} }, addToCart({ product: mockProduct1, quantity: 1 }));
      state = cartReducer(state, removeFromCart(mockProduct1.id));
      expect(state.items[mockProduct1.id]).toBeUndefined();
    });

    it('clears all items from cart', () => {
      let state = cartReducer({ items: {} }, addToCart({ product: mockProduct1, quantity: 1 }));
      state = cartReducer(state, addToCart({ product: mockProduct2, quantity: 2 }));
      expect(Object.keys(state.items).length).toBe(2);

      state = cartReducer(state, clearCart());
      expect(Object.keys(state.items).length).toBe(0);
    });

    it('calculates selectCartItemCount correctly', () => {
      const state = {
        cart: {
          items: {
            [mockProduct1.id]: { product: mockProduct1, quantity: 3 },
            [mockProduct2.id]: { product: mockProduct2, quantity: 2 },
          },
        },
      };

      expect(selectCartItemCount(state)).toBe(5);
    });
  });

  describe('Wishlist Slice', () => {
    it('toggles product into wishlist when not present', () => {
      const state = wishlistReducer({ items: {} }, toggleWishlist(mockProduct1));
      expect(state.items[mockProduct1.id]).toBeDefined();
    });

    it('toggles product out of wishlist when already present', () => {
      let state = wishlistReducer({ items: {} }, toggleWishlist(mockProduct1));
      expect(state.items[mockProduct1.id]).toBeDefined();

      state = wishlistReducer(state, toggleWishlist(mockProduct1));
      expect(state.items[mockProduct1.id]).toBeUndefined();
    });

    it('clears entire wishlist', () => {
      let state = wishlistReducer({ items: {} }, toggleWishlist(mockProduct1));
      state = wishlistReducer(state, toggleWishlist(mockProduct2));
      state = wishlistReducer(state, clearWishlist());
      expect(Object.keys(state.items).length).toBe(0);
    });
  });
});
