import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import {
  CartItem,
  selectCartItemsList,
  selectCartTotalsSummary,
  updateCartQuantity,
  removeFromCart,
  clearCart,
} from '../store/cartSlice';
import { CartItemRow } from '../components/CartItemRow';
import { useTheme } from '../../../core/theme';
import { useTranslation } from '../../../core/i18n/i18n';
import { useToast } from '../../../components/feedback/ToastContext';
import { formatCurrency } from '../../../core/utils/currencyUtils';
import { ScreenContainer } from '../../../components/layout/ScreenContainer';
import { Header } from '../../../components/layout/Header';
import { Input } from '../../../components/ui/Input';
import { Button } from '../../../components/ui/Button';
import { EmptyState } from '../../../components/feedback/EmptyState';

export const CartScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const dispatch = useDispatch();
  const { colors, borderRadius, shadows } = useTheme();
  const { t } = useTranslation();
  const { showSuccess, showInfo, showError } = useToast();

  const cartItems = useSelector(selectCartItemsList);
  const totals = useSelector(selectCartTotalsSummary);

  const [promoCode, setPromoCode] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<{ code: string; percent: number } | null>(null);

  const handleApplyPromo = () => {
    const code = promoCode.trim().toUpperCase();
    if (code === 'AMRUTAM10' || code === 'AYURVEDA10') {
      setAppliedPromo({ code, percent: 10 });
      showSuccess(`Promo code ${code} applied! 10% extra discount`);
    } else if (code === 'AMRUTAM20') {
      setAppliedPromo({ code, percent: 20 });
      showSuccess(`Promo code ${code} applied! 20% extra discount`);
    } else {
      showError('Invalid promo code. Try "AMRUTAM10" or "AMRUTAM20"');
    }
  };

  const handleRemovePromo = () => {
    setAppliedPromo(null);
    setPromoCode('');
    showInfo('Promo code removed');
  };

  const promoDiscountAmount = appliedPromo
    ? Math.round((totals.subtotal - totals.discount) * (appliedPromo.percent / 100))
    : 0;

  const finalTotalAmount = Math.max(0, totals.total - promoDiscountAmount);

  const handleIncrement = (item: CartItem) => {
    dispatch(updateCartQuantity({ productId: item.product.id, quantity: item.quantity + 1 }));
  };

  const handleDecrement = (item: CartItem) => {
    dispatch(updateCartQuantity({ productId: item.product.id, quantity: item.quantity - 1 }));
  };

  const handleRemove = (item: CartItem) => {
    dispatch(removeFromCart(item.product.id));
    showInfo(`Removed ${item.product.name} from cart`);
  };

  const handleClearCart = () => {
    Alert.alert('Clear Cart', 'Are you sure you want to remove all items from your cart?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear All',
        style: 'destructive',
        onPress: () => {
          dispatch(clearCart());
          showInfo('Cart cleared');
        },
      },
    ]);
  };

  const renderCartItem = ({ item }: { item: CartItem }) => (
    <CartItemRow
      item={item}
      onIncrement={handleIncrement}
      onDecrement={handleDecrement}
      onRemove={handleRemove}
      onPressProduct={(i) => navigation.navigate('ProductDetail', { product: i.product })}
    />
  );

  return (
    <ScreenContainer testID="cart-screen">
      <Header
        title={t('shop_cart')}
        showBack
        onBack={() => navigation.goBack()}
        rightIcon={
          cartItems.length > 0 ? (
            <TouchableOpacity
              onPress={handleClearCart}
              accessibilityRole="button"
              accessibilityLabel="Clear cart"
            >
              <Ionicons name="trash-outline" size={20} color={colors.error} />
            </TouchableOpacity>
          ) : undefined
        }
      />

      {cartItems.length === 0 ? (
        <EmptyState
          icon="cart-outline"
          title={t('shop_cartEmpty')}
          message={t('shop_cartEmptyDesc')}
          actionLabel={t('shop_continueShopping')}
          onAction={() => navigation.navigate('ProductCatalog')}
        />
      ) : (
        <>
          <FlatList
            data={cartItems}
            keyExtractor={(item) => item.product.id}
            renderItem={renderCartItem}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            ListFooterComponent={
              <View style={styles.footerContainer}>
                {/* Promo Code Section */}
                <View
                  style={[
                    styles.promoBox,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.borderSubtle,
                      borderRadius: borderRadius.md,
                    },
                    shadows.subtle,
                  ]}
                >
                  <Text style={[styles.sectionTitle, { color: colors.text }]}>Apply Promo Code</Text>
                  {appliedPromo ? (
                    <View
                      style={[
                        styles.appliedPromoRow,
                        {
                          backgroundColor: colors.successLight,
                          borderRadius: borderRadius.sm,
                        },
                      ]}
                    >
                      <View style={styles.promoCodeInfo}>
                        <Ionicons name="pricetag" size={16} color={colors.success} />
                        <Text style={[styles.appliedCodeText, { color: colors.success }]}>
                          {appliedPromo.code} ({appliedPromo.percent}% OFF Applied)
                        </Text>
                      </View>
                      <TouchableOpacity onPress={handleRemovePromo}>
                        <Ionicons name="close-circle" size={18} color={colors.textSecondary} />
                      </TouchableOpacity>
                    </View>
                  ) : (
                    <View style={styles.promoInputRow}>
                      <Input
                        placeholder="Enter coupon code (e.g. AMRUTAM10)"
                        value={promoCode}
                        onChangeText={setPromoCode}
                        autoCapitalize="characters"
                        style={styles.promoInput}
                      />
                      <Button
                        title="Apply"
                        variant="secondary"
                        size="md"
                        onPress={handleApplyPromo}
                        disabled={!promoCode.trim()}
                        style={styles.applyBtn}
                      />
                    </View>
                  )}
                </View>

                {/* Bill Summary */}
                <View
                  style={[
                    styles.billCard,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.borderSubtle,
                      borderRadius: borderRadius.md,
                    },
                    shadows.subtle,
                  ]}
                >
                  <Text style={[styles.sectionTitle, { color: colors.text }]}>
                    Price Breakdown ({cartItems.length} items)
                  </Text>

                  <View style={styles.billRow}>
                    <Text style={[styles.billLabel, { color: colors.textSecondary }]}>
                      Total MRP Subtotal
                    </Text>
                    <Text style={[styles.billVal, { color: colors.text }]}>
                      {formatCurrency(totals.subtotal)}
                    </Text>
                  </View>

                  {totals.discount > 0 && (
                    <View style={styles.billRow}>
                      <Text style={[styles.billLabel, { color: colors.textSecondary }]}>
                        Ayurvedic Formulation Discount
                      </Text>
                      <Text style={[styles.billVal, { color: colors.success }]}>
                        -{formatCurrency(totals.discount)}
                      </Text>
                    </View>
                  )}

                  {promoDiscountAmount > 0 && (
                    <View style={styles.billRow}>
                      <Text style={[styles.billLabel, { color: colors.textSecondary }]}>
                        Promo Coupon Discount
                      </Text>
                      <Text style={[styles.billVal, { color: colors.success }]}>
                        -{formatCurrency(promoDiscountAmount)}
                      </Text>
                    </View>
                  )}

                  <View style={styles.billRow}>
                    <Text style={[styles.billLabel, { color: colors.textSecondary }]}>
                      Delivery Charges
                    </Text>
                    <Text
                      style={[
                        styles.billVal,
                        { color: totals.deliveryFee === 0 ? colors.success : colors.text },
                      ]}
                    >
                      {totals.deliveryFee === 0 ? 'FREE' : formatCurrency(totals.deliveryFee)}
                    </Text>
                  </View>

                  {totals.deliveryFee > 0 && (
                    <Text style={[styles.freeDeliveryHint, { color: colors.textMuted }]}>
                      Add remedies worth {formatCurrency(500 - (totals.subtotal - totals.discount))} more for FREE Delivery!
                    </Text>
                  )}

                  <View style={[styles.divider, { backgroundColor: colors.borderSubtle }]} />

                  <View style={styles.billRow}>
                    <Text style={[styles.grandTotalLabel, { color: colors.text }]}>
                      Grand Total Amount
                    </Text>
                    <Text style={[styles.grandTotalVal, { color: colors.primary }]}>
                      {formatCurrency(finalTotalAmount)}
                    </Text>
                  </View>
                </View>
              </View>
            }
          />

          {/* Sticky Checkout Bar */}
          <View
            style={[
              styles.checkoutBar,
              {
                backgroundColor: colors.surfaceElevated,
                borderTopColor: colors.borderSubtle,
              },
              shadows.floating,
            ]}
          >
            <View style={styles.checkoutPriceCol}>
              <Text style={[styles.totalToPayLabel, { color: colors.textMuted }]}>Total to Pay</Text>
              <Text style={[styles.totalToPayVal, { color: colors.text }]}>
                {formatCurrency(finalTotalAmount)}
              </Text>
            </View>

            <Button
              title="Proceed to Checkout"
              variant="primary"
              size="lg"
              onPress={() =>
                navigation.navigate('Checkout', {
                  totalAmount: finalTotalAmount,
                  promoApplied: appliedPromo,
                })
              }
              rightIcon={<Ionicons name="arrow-forward" size={18} color="#FFFFFF" />}
              style={styles.checkoutBtn}
              testID="proceed-to-checkout-btn"
            />
          </View>
        </>
      )}
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  listContent: {
    padding: 16,
    paddingBottom: 100,
  },
  footerContainer: {
    marginTop: 12,
  },
  promoBox: {
    padding: 14,
    borderWidth: 1,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 10,
  },
  promoInputRow: {
    flexDirection: 'row',
    gap: 8,
  },
  promoInput: {
    flex: 1,
    marginBottom: 0,
  },
  applyBtn: {
    minWidth: 80,
  },
  appliedPromoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 10,
  },
  promoCodeInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  appliedCodeText: {
    fontSize: 13,
    fontWeight: '700',
  },
  billCard: {
    padding: 16,
    borderWidth: 1,
    marginBottom: 16,
  },
  billRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  billLabel: {
    fontSize: 13,
  },
  billVal: {
    fontSize: 13,
    fontWeight: '600',
  },
  freeDeliveryHint: {
    fontSize: 11,
    marginTop: 2,
    marginBottom: 6,
  },
  divider: {
    height: 1,
    marginVertical: 12,
  },
  grandTotalLabel: {
    fontSize: 15,
    fontWeight: '700',
  },
  grandTotalVal: {
    fontSize: 18,
    fontWeight: '700',
  },
  checkoutBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderTopWidth: 1,
    gap: 14,
  },
  checkoutPriceCol: {
    justifyContent: 'center',
  },
  totalToPayLabel: {
    fontSize: 11,
    fontWeight: '500',
  },
  totalToPayVal: {
    fontSize: 18,
    fontWeight: '700',
  },
  checkoutBtn: {
    flex: 1,
  },
});
