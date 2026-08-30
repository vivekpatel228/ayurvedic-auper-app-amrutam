import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Product } from '../../../mocks/generators/productGenerator';
import { ProductFilterParams, ProductSortOption } from '../../../mocks/handlers/shopApiHandler';

export interface ShopState {
  products: Product[];
  page: number;
  total: number;
  hasMore: boolean;
  isLoading: boolean;
  isFetchingMore: boolean;
  error: string | null;
  filters: ProductFilterParams;
  selectedProduct: Product | null;
}

const initialFilters: ProductFilterParams = {
  searchQuery: '',
  category: undefined,
  brand: undefined,
  minPrice: undefined,
  maxPrice: undefined,
  minRating: undefined,
  inStockOnly: false,
  minDiscount: undefined,
  sortBy: 'relevance',
};

const initialState: ShopState = {
  products: [],
  page: 1,
  total: 0,
  hasMore: true,
  isLoading: false,
  isFetchingMore: false,
  error: null,
  filters: initialFilters,
  selectedProduct: null,
};

export const shopSlice = createSlice({
  name: 'shop',
  initialState,
  reducers: {
    setProductsStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    setProductsSuccess: (
      state,
      action: PayloadAction<{ items: Product[]; total: number; page: number; hasMore: boolean }>
    ) => {
      state.isLoading = false;
      state.products = action.payload.items;
      state.total = action.payload.total;
      state.page = action.payload.page;
      state.hasMore = action.payload.hasMore;
      state.error = null;
    },
    appendProductsSuccess: (
      state,
      action: PayloadAction<{ items: Product[]; total: number; page: number; hasMore: boolean }>
    ) => {
      state.isFetchingMore = false;
      const existingIds = new Set(state.products.map((p) => p.id));
      const newItems = action.payload.items.filter((p) => !existingIds.has(p.id));
      state.products.push(...newItems);
      state.total = action.payload.total;
      state.page = action.payload.page;
      state.hasMore = action.payload.hasMore;
    },
    setFetchingMoreProducts: (state, action: PayloadAction<boolean>) => {
      state.isFetchingMore = action.payload;
    },
    setProductsFailure: (state, action: PayloadAction<string>) => {
      state.isLoading = false;
      state.isFetchingMore = false;
      state.error = action.payload;
    },
    setProductFilters: (state, action: PayloadAction<Partial<ProductFilterParams>>) => {
      state.filters = { ...state.filters, ...action.payload };
      state.page = 1;
    },
    setSortOption: (state, action: PayloadAction<ProductSortOption>) => {
      state.filters.sortBy = action.payload;
      state.page = 1;
    },
    resetProductFilters: (state) => {
      state.filters = initialFilters;
      state.page = 1;
    },
    setSelectedProduct: (state, action: PayloadAction<Product | null>) => {
      state.selectedProduct = action.payload;
    },
  },
});

export const {
  setProductsStart,
  setProductsSuccess,
  appendProductsSuccess,
  setFetchingMoreProducts,
  setProductsFailure,
  setProductFilters,
  setSortOption,
  resetProductFilters,
  setSelectedProduct,
} = shopSlice.actions;

export default shopSlice.reducer;
