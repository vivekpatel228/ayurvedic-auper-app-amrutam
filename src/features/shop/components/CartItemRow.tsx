import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CartItem } from '../store/cartSlice';
import { QuantityStepper } from './QuantityStepper';
import { useTheme } from '../../../core/theme';
import { formatCurrency } from '../../../core/utils/currencyUtils';
import { ProductImage } from '../../../components/ui/ProductImage';

export interface CartItemRowProps {
  item: CartItem;
  onIncrement: (item: CartItem) => void;
  onDecrement: (item: CartItem) => void;
  onRemove: (item: CartItem) => void;
  onPressProduct?: (item: CartItem) => void;
}

export const CartItemRow: React.FC<CartItemRowProps> = ({
  item,
  onIncrement,
  onDecrement,
  onRemove,
  onPressProduct,
}) => {
  const { colors, borderRadius, shadows } = useTheme();
  const { product, quantity } = item;

  return (
    <View
      style={[
        styles.container,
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
        onPress={() => onPressProduct?.(item)}
        activeOpacity={0.8}
      >
        <ProductImage
          uri={product.image}
          style={styles.image}
          resizeMode="cover"
          fallbackText={product.name}
          iconSize={20}
        />
      </TouchableOpacity>

      <View style={styles.details}>
        <View style={styles.titleRow}>
          <View style={styles.titleCol}>
            <Text style={[styles.brand, { color: colors.secondaryDark }]} numberOfLines={1}>
              {product.brand}
            </Text>
            <TouchableOpacity onPress={() => onPressProduct?.(item)} activeOpacity={0.8}>
              <Text style={[styles.title, { color: colors.text }]} numberOfLines={2}>
                {product.name}
              </Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            onPress={() => onRemove(item)}
            style={styles.removeBtn}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            accessibilityRole="button"
            accessibilityLabel={`Remove ${product.name} from cart`}
          >
            <Ionicons name="trash-outline" size={18} color={colors.error} />
          </TouchableOpacity>
        </View>

        <View style={styles.bottomRow}>
          <View style={styles.priceContainer}>
            <Text style={[styles.finalPrice, { color: colors.text }]}>
              {formatCurrency(product.finalPrice * quantity)}
            </Text>
            {product.discount > 0 && (
              <Text style={[styles.originalPrice, { color: colors.textMuted }]}>
                {formatCurrency(product.price * quantity)}
              </Text>
            )}
          </View>

          <QuantityStepper
            quantity={quantity}
            maxStock={product.stock}
            onIncrement={() => onIncrement(item)}
            onDecrement={() => onDecrement(item)}
            size="sm"
          />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: 12,
    borderWidth: 1,
    marginBottom: 12,
  },
  imageWrapper: {
    width: 80,
    height: 80,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#F8FAFC',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  details: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'space-between',
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  titleCol: {
    flex: 1,
    marginRight: 6,
  },
  brand: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  title: {
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 17,
  },
  removeBtn: {
    padding: 2,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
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
});
