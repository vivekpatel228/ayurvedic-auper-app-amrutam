/**
 * Currency and Price Utility Functions
 */

export function formatCurrency(amount: number): string {
  if (isNaN(amount) || amount === null || amount === undefined) {
    return '₹0';
  }
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function calculateDiscountPrice(originalPrice: number, discountPercent: number): number {
  if (discountPercent <= 0) return originalPrice;
  const discounted = originalPrice * (1 - discountPercent / 100);
  return Math.round(discounted);
}

export function calculateCartTotals(
  items: Array<{ price: number; discountPercent?: number; quantity: number }>
): {
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
} {
  let subtotal = 0;
  let discountedTotal = 0;

  for (const item of items) {
    const originalItemTotal = item.price * item.quantity;
    const discount = item.discountPercent || 0;
    const finalItemPrice = calculateDiscountPrice(item.price, discount);
    
    subtotal += originalItemTotal;
    discountedTotal += finalItemPrice * item.quantity;
  }

  const totalDiscount = Math.max(0, subtotal - discountedTotal);
  // Free delivery above ₹500
  const deliveryFee = discountedTotal >= 500 || items.length === 0 ? 0 : 50;
  const total = items.length === 0 ? 0 : discountedTotal + deliveryFee;

  return {
    subtotal,
    discount: totalDiscount,
    deliveryFee,
    total,
  };
}
