import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { RootState } from '../../../app/store/rootReducer';
import { addToCart, updateCartQuantity } from '../store/cartSlice';
import { toggleWishlist } from '../store/wishlistSlice';
import { Product } from '../../../mocks/generators/productGenerator';
import { useTheme } from '../../../core/theme';
import { useToast } from '../../../components/feedback/ToastContext';
import { formatCurrency } from '../../../core/utils/currencyUtils';
import { ScreenContainer } from '../../../components/layout/ScreenContainer';
import { Header } from '../../../components/layout/Header';
import { Button } from '../../../components/ui/Button';
import { Badge } from '../../../components/ui/Badge';
import { Tag } from '../../../components/ui/Tag';
import { ProductImage } from '../../../components/ui/ProductImage';
import { QuantityStepper } from '../components/QuantityStepper';

export interface ProductDetailScreenProps {
  route: { params: { product: Product } };
  navigation: any;
}

export const ProductDetailScreen: React.FC<ProductDetailScreenProps> = ({
  route,
  navigation,
}) => {
  const { product } = route.params;
  const dispatch = useDispatch();
  const { colors, borderRadius, shadows } = useTheme();
  const { showSuccess, showInfo } = useToast();

  const [quantity, setQuantity] = useState(1);

  const cartItem = useSelector((state: RootState) => state.cart.items[product.id]);
  const isWishlisted = useSelector((state: RootState) => !!state.wishlist.items[product.id]);
  const cartTotalItems = useSelector((state: RootState) =>
    Object.values(state.cart.items).reduce((sum, i) => sum + i.quantity, 0)
  );

  const isOutOfStock = product.stock <= 0;
  const displayQuantity = cartItem ? cartItem.quantity : quantity;
  const savings = (product.price - product.finalPrice) * displayQuantity;

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    dispatch(addToCart({ product, quantity }));
    showSuccess(`Added ${quantity} x ${product.name} to cart`);
  };

  const handleIncrement = () => {
    if (cartItem) {
      dispatch(
        updateCartQuantity({
          productId: product.id,
          quantity: Math.min(product.stock, cartItem.quantity + 1),
        })
      );
    } else {
      setQuantity((q) => Math.min(product.stock, q + 1));
    }
  };

  const handleDecrement = () => {
    if (cartItem) {
      dispatch(
        updateCartQuantity({
          productId: product.id,
          quantity: Math.max(1, cartItem.quantity - 1),
        })
      );
    } else {
      setQuantity((q) => Math.max(1, q - 1));
    }
  };

  const handleToggleWishlist = () => {
    dispatch(toggleWishlist(product));
    if (isWishlisted) {
      showInfo('Removed from wishlist');
    } else {
      showSuccess('Added to wishlist');
    }
  };

  return (
    <ScreenContainer testID="product-detail-screen">
      <Header
        title={product.brand}
        showBack
        onBack={() => navigation.goBack()}
        rightIcon={
          <View style={styles.headerRightRow}>
            <TouchableOpacity
              onPress={handleToggleWishlist}
              style={styles.headerIconBtn}
              accessibilityRole="button"
              accessibilityLabel={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            >
              <Ionicons
                name={isWishlisted ? 'heart' : 'heart-outline'}
                size={22}
                color={isWishlisted ? '#E11D48' : colors.text}
              />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => navigation.navigate('Cart')}
              style={styles.headerIconBtn}
              accessibilityRole="button"
              accessibilityLabel="View Cart"
            >
              <Ionicons name="cart-outline" size={22} color={colors.text} />
              {cartTotalItems > 0 && (
                <View style={[styles.cartBadge, { backgroundColor: colors.primary }]}>
                  <Text style={styles.cartBadgeText}>{cartTotalItems}</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>
        }
      />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Product Image Container */}
        <View style={[styles.imageContainer, { backgroundColor: colors.surfaceMuted }]}>
          <ProductImage
            uri={product.image}
            style={styles.image}
            resizeMode="cover"
            fallbackText={product.name}
            iconSize={42}
          />

          {product.discount > 0 && (
            <View style={[styles.discountBadge, { backgroundColor: colors.accent }]}>
              <Text style={styles.discountText}>{product.discount}% OFF</Text>
            </View>
          )}

          {isOutOfStock && (
            <View style={styles.outOfStockBanner}>
              <Text style={styles.outOfStockBannerText}>Currently Out of Stock</Text>
            </View>
          )}
        </View>

        <View style={styles.infoSection}>
          {/* Brand & Category */}
          <View style={styles.brandRow}>
            <Text style={[styles.brandText, { color: colors.secondaryDark }]}>
              {product.brand}
            </Text>
            <Badge
              label={
                isOutOfStock
                  ? 'Out of Stock'
                  : product.stock < 10
                  ? `Only ${product.stock} left`
                  : 'In Stock'
              }
              variant={isOutOfStock ? 'error' : product.stock < 10 ? 'warning' : 'success'}
              size="sm"
            />
          </View>

          {/* Product Name */}
          <Text style={[styles.title, { color: colors.text }]}>{product.name}</Text>

          {/* Rating & Reviews */}
          <View style={styles.ratingRow}>
            <View style={[styles.ratingBadge, { backgroundColor: '#FEF3C7' }]}>
              <Ionicons name="star" size={14} color="#D97706" />
              <Text style={styles.ratingVal}>{product.rating.toFixed(1)}</Text>
            </View>
            <Text style={[styles.reviewText, { color: colors.textMuted }]}>
              Based on {product.reviewCount} verified Ayurvedic reviews
            </Text>
          </View>

          {/* Price Breakdown */}
          <View
            style={[
              styles.priceBox,
              {
                backgroundColor: colors.card,
                borderColor: colors.borderSubtle,
                borderRadius: borderRadius.md,
              },
              shadows.subtle,
            ]}
          >
            <View style={styles.priceRow}>
              <Text style={[styles.finalPrice, { color: colors.text }]}>
                {formatCurrency(product.finalPrice)}
              </Text>
              {product.discount > 0 && (
                <Text style={[styles.originalPrice, { color: colors.textMuted }]}>
                  {formatCurrency(product.price)}
                </Text>
              )}
            </View>

            {product.discount > 0 && (
              <Text style={[styles.savingsText, { color: colors.success }]}>
                You save {formatCurrency(savings)} ({product.discount}% Discount)
              </Text>
            )}
            <Text style={[styles.taxInclusiveText, { color: colors.textMuted }]}>
              Inclusive of all taxes. Free shipping on orders above ₹500.
            </Text>
          </View>

          {/* Key Ayurvedic Benefits */}
          <View style={styles.detailCard}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Key Herbal Benefits</Text>
            {product.benefits.map((benefit, idx) => (
              <View key={idx} style={styles.benefitRow}>
                <Ionicons name="checkmark-circle" size={18} color={colors.primary} />
                <Text style={[styles.benefitText, { color: colors.textSecondary }]}>
                  {benefit}
                </Text>
              </View>
            ))}
          </View>

          {/* Active Herbal Ingredients */}
          <View style={styles.detailCard}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Active Ingredients</Text>
            <View style={styles.ingredientsRow}>
              {product.ingredients.map((ing, idx) => (
                <Tag key={idx} label={ing} variant="default" />
              ))}
            </View>
          </View>

          {/* Recommended Usage & Dosage */}
          <View style={styles.detailCard}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Recommended Usage & Dosage
            </Text>
            <View
              style={[
                styles.dosageBox,
                {
                  backgroundColor: colors.surfaceMuted,
                  borderRadius: borderRadius.sm,
                  borderColor: colors.borderSubtle,
                },
              ]}
            >
              <Ionicons name="information-circle-outline" size={20} color={colors.primary} />
              <Text style={[styles.dosageText, { color: colors.text }]}>{product.dosage}</Text>
            </View>
          </View>

          {/* Product Description */}
          <View style={styles.detailCard}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>About this Formulation</Text>
            <Text style={[styles.description, { color: colors.textSecondary }]}>
              {product.description}
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Sticky Bottom Actions */}
      <View
        style={[
          styles.bottomBar,
          {
            backgroundColor: colors.surfaceElevated,
            borderTopColor: colors.borderSubtle,
          },
          shadows.floating,
        ]}
      >
        {!isOutOfStock && (
          <QuantityStepper
            quantity={displayQuantity}
            maxStock={product.stock}
            onIncrement={handleIncrement}
            onDecrement={handleDecrement}
            size="md"
            style={styles.bottomStepper}
          />
        )}

        <Button
          title={
            isOutOfStock
              ? 'Out of Stock'
              : cartItem
              ? 'View Cart'
              : 'Add to Cart'
          }
          variant="primary"
          size="md"
          disabled={isOutOfStock}
          onPress={() => {
            if (isOutOfStock) return;
            if (cartItem) {
              navigation.navigate('Cart');
            } else {
              handleAddToCart();
            }
          }}
          style={styles.actionBtn}
          textStyle={styles.actionBtnText}
          leftIcon={
            <Ionicons
              name={cartItem ? 'cart' : 'cart-outline'}
              size={18}
              color="#FFFFFF"
            />
          }
        />
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  headerRightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: 12,
  },
  headerIconBtn: {
    position: 'relative',
    padding: 4,
  },
  cartBadge: {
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
  cartBadgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '700',
  },
  scrollContent: {
    paddingBottom: 90,
  },
  imageContainer: {
    width: '100%',
    height: 300,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  discountBadge: {
    position: 'absolute',
    top: 14,
    left: 14,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  discountText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  outOfStockBanner: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(185, 28, 28, 0.9)',
    paddingVertical: 8,
    alignItems: 'center',
  },
  outOfStockBannerText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
    textTransform: 'uppercase',
  },
  infoSection: {
    padding: 16,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  brandText: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    lineHeight: 24,
    marginBottom: 8,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginRight: 8,
    gap: 4,
  },
  ratingVal: {
    fontSize: 12,
    fontWeight: '700',
    color: '#B45309',
  },
  reviewText: {
    fontSize: 12,
  },
  priceBox: {
    padding: 14,
    borderWidth: 1,
    marginBottom: 16,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
  },
  finalPrice: {
    fontSize: 22,
    fontWeight: '700',
  },
  originalPrice: {
    fontSize: 14,
    textDecorationLine: 'line-through',
  },
  savingsText: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 4,
  },
  taxInclusiveText: {
    fontSize: 11,
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 10,
  },
  detailCard: {
    marginBottom: 18,
  },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
    gap: 8,
  },
  benefitText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
  },
  ingredientsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  dosageBox: {
    flexDirection: 'row',
    padding: 12,
    borderWidth: 1,
    alignItems: 'flex-start',
    gap: 10,
  },
  dosageText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
  },
  description: {
    fontSize: 13,
    lineHeight: 20,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingBottom: Platform.OS === 'ios' ? 26 : 14,
    borderTopWidth: 1,
    gap: 12,
  },
  bottomStepper: {
    height: 42,
    borderRadius: 8,
  },
  actionBtn: {
    flex: 1,
    height: 42,
    paddingVertical: 0,
    borderRadius: 8,
  },
  actionBtnText: {
    fontSize: 14,
    fontWeight: '700',
  },
});
