import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { RootState } from '../../../app/store/rootReducer';
import { toggleWishlist } from '../store/wishlistSlice';
import { addToCart } from '../store/cartSlice';
import { Product } from '../../../mocks/generators/productGenerator';
import { useTheme } from '../../../core/theme';
import { useTranslation } from '../../../core/i18n/i18n';
import { useToast } from '../../../components/feedback/ToastContext';
import { formatCurrency } from '../../../core/utils/currencyUtils';
import { ScreenContainer } from '../../../components/layout/ScreenContainer';
import { Header } from '../../../components/layout/Header';
import { EmptyState } from '../../../components/feedback/EmptyState';
import { Button } from '../../../components/ui/Button';
import { ProductImage } from '../../../components/ui/ProductImage';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 44) / 2;

export const WishlistScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const dispatch = useDispatch();
  const { colors, borderRadius, shadows } = useTheme();
  const { t } = useTranslation();
  const { showSuccess, showInfo } = useToast();

  const wishlistMap = useSelector((state: RootState) => state.wishlist.items);
  const wishlistItems = Object.values(wishlistMap);

  const handleRemove = (product: Product) => {
    dispatch(toggleWishlist(product));
    showInfo(`Removed ${product.name} from wishlist`);
  };

  const handleMoveToCart = (product: Product) => {
    dispatch(addToCart({ product, quantity: 1 }));
    dispatch(toggleWishlist(product));
    showSuccess(`Moved ${product.name} to cart`);
  };

  const renderWishlistItem = ({ item }: { item: Product }) => (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderRadius: borderRadius.md,
          borderColor: colors.borderSubtle,
        },
        shadows.card,
      ]}
    >
      <TouchableOpacity
        style={styles.imageWrapper}
        onPress={() => navigation.navigate('ProductDetail', { product: item })}
        activeOpacity={0.85}
      >
        <ProductImage
          uri={item.image}
          style={styles.image}
          resizeMode="cover"
          fallbackText={item.brand || 'Amrutam'}
          iconSize={22}
        />
        <TouchableOpacity
          style={[styles.removeHeartBtn, { backgroundColor: colors.surface }]}
          onPress={() => handleRemove(item)}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityRole="button"
          accessibilityLabel="Remove from wishlist"
        >
          <Ionicons name="heart" size={18} color="#E11D48" />
        </TouchableOpacity>
      </TouchableOpacity>

      <View style={styles.cardContent}>
        <Text style={[styles.brand, { color: colors.secondaryDark }]} numberOfLines={1}>
          {item.brand}
        </Text>
        <TouchableOpacity
          onPress={() => navigation.navigate('ProductDetail', { product: item })}
          activeOpacity={0.85}
        >
          <Text style={[styles.title, { color: colors.text }]} numberOfLines={2}>
            {item.name}
          </Text>
        </TouchableOpacity>

        <View style={styles.priceRow}>
          <Text style={[styles.finalPrice, { color: colors.text }]}>
            {formatCurrency(item.finalPrice)}
          </Text>
          {item.discount > 0 && (
            <Text style={[styles.originalPrice, { color: colors.textMuted }]}>
              {formatCurrency(item.price)}
            </Text>
          )}
        </View>

        <Button
          title="Move to Cart"
          variant="primary"
          size="sm"
          onPress={() => handleMoveToCart(item)}
          leftIcon={<Ionicons name="cart-outline" size={14} color="#FFFFFF" />}
          style={styles.moveToCartBtn}
        />
      </View>
    </View>
  );

  return (
    <ScreenContainer testID="wishlist-screen">
      <Header
        title={t('shop_wishlist')}
        showBack
        onBack={() => navigation.goBack()}
      />

      {wishlistItems.length === 0 ? (
        <EmptyState
          icon="heart-outline"
          title={t('shop_wishlistEmpty')}
          message={t('shop_wishlistEmptyDesc')}
          actionLabel={t('shop_continueShopping')}
          onAction={() => navigation.navigate('ProductCatalog')}
        />
      ) : (
        <FlatList
          data={wishlistItems}
          keyExtractor={(item) => item.id}
          renderItem={renderWishlistItem}
          numColumns={2}
          columnWrapperStyle={styles.columnWrapper}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  listContent: {
    padding: 16,
    paddingBottom: 40,
  },
  columnWrapper: {
    justifyContent: 'space-between',
  },
  card: {
    width: CARD_WIDTH,
    borderWidth: 1,
    marginBottom: 14,
    overflow: 'hidden',
  },
  imageWrapper: {
    width: '100%',
    height: 130,
    position: 'relative',
    backgroundColor: '#F8FAFC',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  removeHeartBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardContent: {
    padding: 10,
  },
  brand: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  title: {
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 16,
    minHeight: 32,
    marginBottom: 6,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
    marginBottom: 8,
  },
  finalPrice: {
    fontSize: 13,
    fontWeight: '700',
  },
  originalPrice: {
    fontSize: 10,
    textDecorationLine: 'line-through',
  },
  moveToCartBtn: {
    width: '100%',
  },
});
