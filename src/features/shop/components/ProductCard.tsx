import React, { memo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Product } from '../../../mocks/generators/productGenerator';
import { useTheme } from '../../../core/theme';
import { formatCurrency } from '../../../core/utils/currencyUtils';
import { ProductImage } from '../../../components/ui/ProductImage';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 44) / 2;

export interface ProductCardProps {
  product: Product;
  onPress: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onToggleWishlist: (product: Product) => void;
  isWishlisted: boolean;
  isInCart: boolean;
  cartQuantity?: number;
  testID?: string;
}

export const ProductCard: React.FC<ProductCardProps> = memo(
  ({
    product,
    onPress,
    onAddToCart,
    onToggleWishlist,
    isWishlisted,
    isInCart,
    cartQuantity = 0,
    testID,
  }) => {
    const { colors, borderRadius, shadows } = useTheme();
    const isOutOfStock = product.stock === 0;

    return (
      <TouchableOpacity
        style={[
          styles.container,
          {
            backgroundColor: colors.card,
            borderRadius: borderRadius.md,
            borderColor: colors.borderSubtle,
          },
          shadows.card,
        ]}
        onPress={() => onPress(product)}
        activeOpacity={0.88}
        testID={testID || `product-card-${product.id}`}
        accessibilityRole="button"
        accessibilityLabel={`${product.name}, by ${product.brand}, price ${formatCurrency(
          product.finalPrice
        )}`}
      >
        {/* Top Image & Overlays */}
        <View style={[styles.imageContainer, { borderTopLeftRadius: borderRadius.md, borderTopRightRadius: borderRadius.md }]}>
          <ProductImage
            uri={product.image}
            style={styles.image}
            resizeMode="cover"
            fallbackText={product.brand || 'Amrutam Herbals'}
          />

          {/* Discount Tag */}
          {product.discount > 0 && (
            <View style={[styles.discountBadge, { backgroundColor: colors.accent }]}>
              <Text style={styles.discountText}>{product.discount}% OFF</Text>
            </View>
          )}

          {/* Out of Stock Overlay */}
          {isOutOfStock && (
            <View style={styles.outOfStockOverlay}>
              <Text style={styles.outOfStockText}>Out of Stock</Text>
            </View>
          )}

          {/* Wishlist Button */}
          <TouchableOpacity
            style={[
              styles.wishlistBtn,
              { backgroundColor: colors.surface, borderRadius: borderRadius.full },
              shadows.subtle,
            ]}
            onPress={() => onToggleWishlist(product)}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            accessibilityRole="button"
            accessibilityLabel={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          >
            <Ionicons
              name={isWishlisted ? 'heart' : 'heart-outline'}
              size={18}
              color={isWishlisted ? '#E11D48' : colors.textMuted}
            />
          </TouchableOpacity>
        </View>

        {/* Content Details */}
        <View style={styles.content}>
          {/* Brand & Category */}
          <Text style={[styles.brandText, { color: colors.secondaryDark }]} numberOfLines={1}>
            {product.brand}
          </Text>

          {/* Product Name */}
          <Text style={[styles.title, { color: colors.text }]} numberOfLines={2}>
            {product.name}
          </Text>

          {/* Rating */}
          <View style={styles.ratingRow}>
            <Ionicons name="star" size={13} color="#F59E0B" />
            <Text style={[styles.ratingVal, { color: colors.text }]}>
              {product.rating.toFixed(1)}
            </Text>
            <Text style={[styles.reviewCount, { color: colors.textMuted }]}>
              ({product.reviewCount})
            </Text>
          </View>

          {/* Price & Action Row */}
          <View style={styles.bottomRow}>
            <View style={styles.priceContainer}>
              <Text style={[styles.finalPrice, { color: colors.text }]}>
                {formatCurrency(product.finalPrice)}
              </Text>
              {product.discount > 0 && (
                <Text style={[styles.originalPrice, { color: colors.textMuted }]}>
                  {formatCurrency(product.price)}
                </Text>
              )}
            </View>

            <TouchableOpacity
              style={[
                styles.addBtn,
                {
                  backgroundColor: isOutOfStock
                    ? colors.surfaceMuted
                    : isInCart
                    ? colors.primaryDark
                    : colors.primary,
                  borderRadius: borderRadius.sm,
                },
              ]}
              onPress={() => !isOutOfStock && onAddToCart(product)}
              disabled={isOutOfStock}
              accessibilityRole="button"
              accessibilityLabel={
                isOutOfStock
                  ? 'Out of stock'
                  : isInCart
                  ? `In cart, ${cartQuantity} items`
                  : 'Add to cart'
              }
            >
              {isInCart ? (
                <View style={styles.inCartRow}>
                  <Ionicons name="checkmark" size={14} color="#FFFFFF" />
                  <Text style={styles.addBtnText}>({cartQuantity})</Text>
                </View>
              ) : (
                <Text style={[styles.addBtnText, isOutOfStock && { color: colors.textMuted }]}>
                  {isOutOfStock ? 'Sold' : 'ADD'}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    );
  }
);

ProductCard.displayName = 'ProductCard';

const styles = StyleSheet.create({
  container: {
    width: CARD_WIDTH,
    borderWidth: 1,
    marginBottom: 14,
    overflow: 'hidden',
  },
  imageContainer: {
    width: '100%',
    height: 140,
    position: 'relative',
    backgroundColor: '#F8FAFC',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  discountBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  discountText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
  outOfStockOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  outOfStockText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  wishlistBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    padding: 10,
    flex: 1,
    justifyContent: 'space-between',
  },
  brandText: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  title: {
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 17,
    minHeight: 34,
    marginBottom: 6,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  ratingVal: {
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 3,
  },
  reviewCount: {
    fontSize: 11,
    marginLeft: 3,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  priceContainer: {
    flex: 1,
  },
  finalPrice: {
    fontSize: 14,
    fontWeight: '700',
  },
  originalPrice: {
    fontSize: 11,
    textDecorationLine: 'line-through',
    marginTop: 1,
  },
  addBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inCartRow: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: 2,
  },
  addBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
});
