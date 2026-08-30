import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { RootState } from '../../../app/store/rootReducer';
import {
  setProductsStart,
  setProductsSuccess,
  appendProductsSuccess,
  setFetchingMoreProducts,
  setProductsFailure,
  setProductFilters,
  setSortOption,
  resetProductFilters,
} from '../store/shopSlice';
import { addToCart } from '../store/cartSlice';
import { toggleWishlist } from '../store/wishlistSlice';
import { ShopApiHandler, ProductSortOption } from '../../../mocks/handlers/shopApiHandler';
import { Product } from '../../../mocks/generators/productGenerator';
import { PRODUCT_CATEGORIES } from '../../../mocks/datasets/ayurvedicData';
import { useTheme } from '../../../core/theme';
import { useTranslation } from '../../../core/i18n/i18n';
import { useToast } from '../../../components/feedback/ToastContext';
import { useDebounce } from '../../../core/utils/useDebounce';
import { ScreenContainer } from '../../../components/layout/ScreenContainer';
import { Header } from '../../../components/layout/Header';
import { Input } from '../../../components/ui/Input';
import { SkeletonGrid } from '../../../components/feedback/SkeletonLoader';
import { EmptyState } from '../../../components/feedback/EmptyState';
import { ErrorState } from '../../../components/feedback/ErrorState';
import { LoadingIndicator } from '../../../components/feedback/LoadingIndicator';
import { ProductCard } from '../components/ProductCard';
import { ProductFilterModal } from '../components/ProductFilterModal';
import { ProductSortModal } from '../components/ProductSortModal';

export const ProductCatalogScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const dispatch = useDispatch();
  const { colors, borderRadius } = useTheme();
  const { t } = useTranslation();
  const { showSuccess, showInfo } = useToast();

  const { products, page, total, hasMore, isLoading, isFetchingMore, error, filters } =
    useSelector((state: RootState) => state.shop);
  const cartItems = useSelector((state: RootState) => state.cart.items);
  const wishlistItems = useSelector((state: RootState) => state.wishlist.items);

  const [searchInput, setSearchInput] = useState(filters.searchQuery || '');
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [sortModalVisible, setSortModalVisible] = useState(false);

  const debouncedSearch = useDebounce(searchInput, 300);

  // Sync debounced search to store
  useEffect(() => {
    if (debouncedSearch !== (filters.searchQuery || '')) {
      dispatch(setProductFilters({ searchQuery: debouncedSearch }));
    }
  }, [debouncedSearch, dispatch, filters.searchQuery]);

  // Fetch products when filters or sort change
  const fetchProducts = useCallback(
    async (pageToFetch = 1, isAppend = false) => {
      if (isAppend) {
        dispatch(setFetchingMoreProducts(true));
      } else {
        dispatch(setProductsStart());
      }

      try {
        const result = await ShopApiHandler.getProducts({
          ...filters,
          page: pageToFetch,
          limit: 20,
        });

        if (isAppend) {
          dispatch(
            appendProductsSuccess({
              items: result.items,
              total: result.total,
              page: result.page,
              hasMore: result.hasMore,
            })
          );
        } else {
          dispatch(
            setProductsSuccess({
              items: result.items,
              total: result.total,
              page: result.page,
              hasMore: result.hasMore,
            })
          );
        }
      } catch (err) {
        dispatch(setProductsFailure((err as Error).message));
      }
    },
    [dispatch, filters]
  );

  useEffect(() => {
    fetchProducts(1, false);
  }, [fetchProducts]);

  const handleLoadMore = () => {
    if (!isLoading && !isFetchingMore && hasMore) {
      fetchProducts(page + 1, true);
    }
  };

  const handleCategorySelect = (cat?: string) => {
    dispatch(setProductFilters({ category: filters.category === cat ? undefined : cat }));
  };

  const handleAddToCart = (product: Product) => {
    dispatch(addToCart({ product, quantity: 1 }));
    showSuccess(`Added ${product.name} to cart`);
  };

  const handleToggleWishlist = (product: Product) => {
    const isCurrentlyWishlisted = !!wishlistItems[product.id];
    dispatch(toggleWishlist(product));
    if (isCurrentlyWishlisted) {
      showInfo(`Removed from wishlist`);
    } else {
      showSuccess(`Saved to wishlist`);
    }
  };

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.category) count++;
    if (filters.brand) count++;
    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) count++;
    if (filters.minRating !== undefined) count++;
    if (filters.minDiscount !== undefined) count++;
    if (filters.inStockOnly) count++;
    return count;
  }, [filters]);

  const cartTotalItems = useMemo(
    () => Object.values(cartItems).reduce((sum, i) => sum + i.quantity, 0),
    [cartItems]
  );

  const renderProductItem = ({ item }: { item: Product }) => {
    const isWishlisted = !!wishlistItems[item.id];
    const cartItem = cartItems[item.id];
    const isInCart = !!cartItem;
    const cartQuantity = cartItem?.quantity;

    return (
      <ProductCard
        product={item}
        onPress={(p) => navigation.navigate('ProductDetail', { product: p })}
        onAddToCart={handleAddToCart}
        onToggleWishlist={handleToggleWishlist}
        isWishlisted={isWishlisted}
        isInCart={isInCart}
        cartQuantity={cartQuantity}
      />
    );
  };

  return (
    <ScreenContainer testID="product-catalog-screen">
      <Header
        title={t('nav_shop')}
        showBack={false}
        rightIcon={
          <View style={styles.headerIcons}>
            <TouchableOpacity
              onPress={() => navigation.navigate('Wishlist')}
              style={styles.headerIconBtn}
              accessibilityRole="button"
              accessibilityLabel="View Wishlist"
            >
              <Ionicons name="heart-outline" size={22} color={colors.text} />
              {Object.keys(wishlistItems).length > 0 && (
                <View style={[styles.badgeCount, { backgroundColor: '#E11D48' }]}>
                  <Text style={styles.badgeText}>{Object.keys(wishlistItems).length}</Text>
                </View>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => navigation.navigate('Cart')}
              style={styles.headerIconBtn}
              accessibilityRole="button"
              accessibilityLabel="View Cart"
            >
              <Ionicons name="cart-outline" size={22} color={colors.text} />
              {cartTotalItems > 0 && (
                <View style={[styles.badgeCount, { backgroundColor: colors.primary }]}>
                  <Text style={styles.badgeText}>{cartTotalItems}</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>
        }
      />

      {/* Search Bar */}
      <View style={styles.searchSection}>
        <Input
          placeholder={t('shop_searchPlaceholder')}
          value={searchInput}
          onChangeText={setSearchInput}
          leftIcon={<Ionicons name="search-outline" size={18} color={colors.textMuted} />}
          rightIcon={
            searchInput.length > 0 ? (
              <TouchableOpacity onPress={() => setSearchInput('')}>
                <Ionicons name="close-circle" size={18} color={colors.textMuted} />
              </TouchableOpacity>
            ) : undefined
          }
          style={styles.searchInput}
          testID="product-search-input"
        />

        {/* Filter and Sort Action Buttons */}
        <View style={styles.actionFilterRow}>
          <TouchableOpacity
            style={[
              styles.actionBtn,
              {
                backgroundColor: colors.card,
                borderColor: activeFilterCount > 0 ? colors.primary : colors.borderSubtle,
                borderRadius: borderRadius.sm,
              },
            ]}
            onPress={() => setFilterModalVisible(true)}
            accessibilityRole="button"
            accessibilityLabel="Open filters"
          >
            <Ionicons
              name="options-outline"
              size={16}
              color={activeFilterCount > 0 ? colors.primary : colors.text}
            />
            <Text
              style={[
                styles.actionBtnText,
                { color: activeFilterCount > 0 ? colors.primary : colors.text },
              ]}
            >
              Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.actionBtn,
              {
                backgroundColor: colors.card,
                borderColor: colors.borderSubtle,
                borderRadius: borderRadius.sm,
              },
            ]}
            onPress={() => setSortModalVisible(true)}
            accessibilityRole="button"
            accessibilityLabel="Open sorting"
          >
            <Ionicons name="swap-vertical-outline" size={16} color={colors.text} />
            <Text style={[styles.actionBtnText, { color: colors.text }]}>Sort</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Category Pills Bar */}
      <View style={[styles.categoriesContainer, { borderBottomColor: colors.borderSubtle }]}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesScroll}
        >
          <TouchableOpacity
            style={[
              styles.catChip,
              {
                backgroundColor: !filters.category ? colors.primary : colors.surfaceMuted,
                borderRadius: borderRadius.full,
              },
            ]}
            onPress={() => handleCategorySelect(undefined)}
          >
            <Text
              style={[
                styles.catChipText,
                { color: !filters.category ? '#FFFFFF' : colors.textSecondary },
              ]}
            >
              All Remedies
            </Text>
          </TouchableOpacity>

          {PRODUCT_CATEGORIES.map((cat) => {
            const isSelected = filters.category === cat;
            return (
              <TouchableOpacity
                key={cat}
                style={[
                  styles.catChip,
                  {
                    backgroundColor: isSelected ? colors.primary : colors.surfaceMuted,
                    borderRadius: borderRadius.full,
                  },
                ]}
                onPress={() => handleCategorySelect(cat)}
              >
                <Text
                  style={[
                    styles.catChipText,
                    { color: isSelected ? '#FFFFFF' : colors.textSecondary },
                  ]}
                >
                  {cat}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Results Header Count */}
      {!isLoading && (
        <View style={styles.resultsInfoRow}>
          <Text style={[styles.resultsCountText, { color: colors.textMuted }]}>
            {total.toLocaleString()} Authentic Herbal Products
          </Text>
        </View>
      )}

      {/* Main Content Area */}
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <SkeletonGrid count={6} />
        </View>
      ) : error ? (
        <ErrorState
          message={error}
          onRetry={() => fetchProducts(1, false)}
        />
      ) : (
        <FlatList
          data={products}
          keyExtractor={(item) => item.id}
          renderItem={renderProductItem}
          numColumns={2}
          columnWrapperStyle={styles.columnWrapper}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.5}
          ListFooterComponent={
            isFetchingMore ? (
              <View style={styles.footerLoader}>
                <LoadingIndicator message="Loading more authentic remedies..." />
              </View>
            ) : null
          }
          ListEmptyComponent={
            <EmptyState
              icon="search-outline"
              title="No Products Found"
              message="We could not find any Ayurvedic remedies matching your filters. Try adjusting search criteria."
              actionLabel="Reset All Filters"
              onAction={() => dispatch(resetProductFilters())}
            />
          }
        />
      )}

      {/* Filter Modal */}
      <ProductFilterModal
        visible={filterModalVisible}
        onClose={() => setFilterModalVisible(false)}
        filters={filters}
        onApply={(newFilters) => dispatch(setProductFilters(newFilters))}
        onReset={() => dispatch(resetProductFilters())}
      />

      {/* Sort Modal */}
      <ProductSortModal
        visible={sortModalVisible}
        onClose={() => setSortModalVisible(false)}
        selectedSort={filters.sortBy || 'relevance'}
        onSelectSort={(sort: ProductSortOption) => dispatch(setSortOption(sort))}
      />
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  headerIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: 12,
  },
  headerIconBtn: {
    position: 'relative',
    padding: 4,
  },
  badgeCount: {
    position: 'absolute',
    top: -2,
    right: -4,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '700',
  },
  searchSection: {
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  searchInput: {
    marginBottom: 8,
  },
  actionFilterRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderWidth: 1,
    gap: 6,
  },
  actionBtnText: {
    fontSize: 12,
    fontWeight: '600',
  },
  categoriesContainer: {
    borderBottomWidth: 1,
    paddingVertical: 8,
  },
  categoriesScroll: {
    paddingHorizontal: 16,
    gap: 8,
  },
  catChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  catChipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  resultsInfoRow: {
    paddingHorizontal: 16,
    paddingVertical: 6,
  },
  resultsCountText: {
    fontSize: 12,
    fontWeight: '500',
  },
  loadingContainer: {
    padding: 16,
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  columnWrapper: {
    justifyContent: 'space-between',
  },
  footerLoader: {
    paddingVertical: 20,
    alignItems: 'center',
  },
});
