/**
 * Shop API Mock Handler
 * Handles filtering, search, sorting, and pagination across 20,000 products.
 */

import { generateAllProducts, Product } from '../generators/productGenerator';
import { simulateNetworkCondition } from './mockApiEngine';
import { PaginatedResult } from '../../core/types';
import { NotFoundError, ValidationError } from '../../core/errors/AppError';

export type ProductSortOption =
  | 'relevance'
  | 'price_asc'
  | 'price_desc'
  | 'rating_desc'
  | 'discount_desc'
  | 'newest';

export interface ProductFilterParams {
  searchQuery?: string;
  category?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  inStockOnly?: boolean;
  minDiscount?: number;
  sortBy?: ProductSortOption;
  page?: number;
  limit?: number;
}

export interface CheckoutRequest {
  items: Array<{ productId: string; quantity: number; price: number }>;
  shippingAddress: {
    fullName: string;
    phone: string;
    street: string;
    city: string;
    postalCode: string;
  };
  paymentMethod: 'UPI' | 'Card' | 'NetBanking' | 'COD';
  totalAmount: number;
}

export interface OrderConfirmation {
  orderId: string;
  trackingNumber: string;
  status: 'confirmed' | 'processing';
  itemsCount: number;
  totalAmount: number;
  estimatedDeliveryDate: string;
  placedAt: string;
}

export class ShopApiHandler {
  public static async getProducts(params: ProductFilterParams = {}): Promise<PaginatedResult<Product>> {
    await simulateNetworkCondition('getProducts');

    const allProducts = generateAllProducts(20000);
    const {
      searchQuery = '',
      category,
      brand,
      minPrice,
      maxPrice,
      minRating,
      inStockOnly,
      minDiscount,
      sortBy = 'relevance',
      page = 1,
      limit = 20,
    } = params;

    const normalizedQuery = searchQuery.trim().toLowerCase();

    // Fast indexed filtering
    const filtered = allProducts.filter((product) => {
      if (normalizedQuery) {
        const matchName = product.name.toLowerCase().includes(normalizedQuery);
        const matchBrand = product.brand.toLowerCase().includes(normalizedQuery);
        const matchCat = product.category.toLowerCase().includes(normalizedQuery);
        const matchTag = product.tags.some((t) => t.toLowerCase().includes(normalizedQuery));
        const matchIng = product.ingredients.some((ing) => ing.toLowerCase().includes(normalizedQuery));
        if (!matchName && !matchBrand && !matchCat && !matchTag && !matchIng) {
          return false;
        }
      }

      if (category && product.category !== category) {
        return false;
      }

      if (brand && product.brand !== brand) {
        return false;
      }

      if (minPrice !== undefined && product.finalPrice < minPrice) {
        return false;
      }

      if (maxPrice !== undefined && product.finalPrice > maxPrice) {
        return false;
      }

      if (minRating !== undefined && product.rating < minRating) {
        return false;
      }

      if (inStockOnly && product.stock <= 0) {
        return false;
      }

      if (minDiscount !== undefined && product.discount < minDiscount) {
        return false;
      }

      return true;
    });

    // Sorting
    switch (sortBy) {
      case 'price_asc':
        filtered.sort((a, b) => a.finalPrice - b.finalPrice);
        break;
      case 'price_desc':
        filtered.sort((a, b) => b.finalPrice - a.finalPrice);
        break;
      case 'rating_desc':
        filtered.sort((a, b) => b.rating - a.rating);
        break;
      case 'discount_desc':
        filtered.sort((a, b) => b.discount - a.discount);
        break;
      case 'newest':
        filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        break;
      case 'relevance':
      default:
        // Keep natural seeded order
        break;
    }

    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const items = filtered.slice(startIndex, endIndex);

    return {
      items,
      page,
      limit,
      total: filtered.length,
      hasMore: endIndex < filtered.length,
    };
  }

  public static async getProductById(id: string): Promise<Product> {
    await simulateNetworkCondition(`getProductById_${id}`);
    const allProducts = generateAllProducts(20000);
    const prod = allProducts.find((p) => p.id === id);
    if (!prod) {
      throw new NotFoundError('Product', id);
    }
    return prod;
  }

  public static async checkout(req: CheckoutRequest): Promise<OrderConfirmation> {
    await simulateNetworkCondition('checkout');

    if (!req.items || req.items.length === 0) {
      throw new ValidationError('Checkout cart is empty.');
    }

    const now = new Date();
    const deliveryDate = new Date(now);
    deliveryDate.setDate(now.getDate() + 4);

    return {
      orderId: `ORD_${Date.now()}_${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
      trackingNumber: `AMR-${Math.floor(100000000 + Math.random() * 900000000)}`,
      status: 'confirmed',
      itemsCount: req.items.reduce((acc, curr) => acc + curr.quantity, 0),
      totalAmount: req.totalAmount,
      estimatedDeliveryDate: deliveryDate.toISOString().split('T')[0],
      placedAt: now.toISOString(),
    };
  }
}
