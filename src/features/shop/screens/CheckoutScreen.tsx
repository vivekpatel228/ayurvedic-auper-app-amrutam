import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { selectCartItemsList, clearCart, addOrder } from '../store/cartSlice';
import { enqueueOperation } from '../../../core/sync/syncSlice';
import { ShopApiHandler, OrderConfirmation } from '../../../mocks/handlers/shopApiHandler';
import { useTheme } from '../../../core/theme';
import { useTranslation } from '../../../core/i18n/i18n';
import { useNetworkStatus } from '../../../core/network/useNetworkStatus';
import { useToast } from '../../../components/feedback/ToastContext';
import { generateIdempotencyKey } from '../../../core/utils/idGenerator';
import { formatCurrency } from '../../../core/utils/currencyUtils';
import { ScreenContainer } from '../../../components/layout/ScreenContainer';
import { Header } from '../../../components/layout/Header';
import { Button } from '../../../components/ui/Button';

type PaymentMethod = 'UPI' | 'Card' | 'NetBanking' | 'COD';

const SAMPLE_ADDRESSES = [
  {
    id: 'addr_1',
    label: 'Home (Default)',
    fullName: 'Vivek Patel',
    phone: '+91 98765 43210',
    street: 'B-402, Shivalik Heights, Bodakdev',
    city: 'Ahmedabad, Gujarat',
    postalCode: '380054',
  },
  {
    id: 'addr_2',
    label: 'Office',
    fullName: 'Vivek Patel',
    phone: '+91 98765 43210',
    street: 'Tower C, 5th Floor, Sindhu Bhavan Road',
    city: 'Ahmedabad, Gujarat',
    postalCode: '380059',
  },
];

export interface CheckoutScreenProps {
  route: { params: { totalAmount: number; promoApplied?: { code: string; percent: number } | null } };
  navigation: any;
}

export const CheckoutScreen: React.FC<CheckoutScreenProps> = ({ route, navigation }) => {
  const { totalAmount } = route.params;
  const dispatch = useDispatch();
  const { colors, borderRadius, shadows } = useTheme();
  const { t } = useTranslation();
  const { isOnline } = useNetworkStatus();
  const { showSuccess, showInfo, showError } = useToast();

  const cartItems = useSelector(selectCartItemsList);

  const [selectedAddressId, setSelectedAddressId] = useState('addr_1');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const selectedAddress = SAMPLE_ADDRESSES.find((a) => a.id === selectedAddressId) || SAMPLE_ADDRESSES[0];

  const idempotencyKey = useMemo(
    () => generateIdempotencyKey('checkout', `${Date.now()}_${cartItems.length}`),
    [cartItems.length]
  );

  const handlePlaceOrder = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);

    const orderPayload = {
      items: cartItems.map((i) => ({
        productId: i.product.id,
        quantity: i.quantity,
        price: i.product.finalPrice,
      })),
      shippingAddress: {
        fullName: selectedAddress.fullName,
        phone: selectedAddress.phone,
        street: selectedAddress.street,
        city: selectedAddress.city,
        postalCode: selectedAddress.postalCode,
      },
      paymentMethod,
      totalAmount,
    };

    if (!isOnline) {
      // Offline Flow
      const offlineOrderId = `ord_off_${Date.now()}`;
      const mockOrder: OrderConfirmation = {
        orderId: offlineOrderId,
        trackingNumber: `AMRUT-${Math.floor(100000 + Math.random() * 900000)}`,
        status: 'processing',
        itemsCount: cartItems.reduce((s, i) => s + i.quantity, 0),
        totalAmount,
        estimatedDeliveryDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
        placedAt: new Date().toISOString(),
      };

      dispatch(
        enqueueOperation({
          type: 'UPDATE_CART_CHECKOUT',
          idempotencyKey,
          payload: {
            ...orderPayload,
            orderId: offlineOrderId,
            idempotencyKey,
          },
          maxRetries: 3,
        })
      );

      dispatch(
        addOrder({
          ...mockOrder,
          items: cartItems.map((i) => ({
            title: i.product.name,
            quantity: i.quantity,
            image: i.product.image,
            price: i.product.finalPrice,
          })),
        })
      );

      dispatch(clearCart());
      setIsSubmitting(false);
      showInfo('Order placed in offline queue. Will sync automatically.');

      navigation.replace('OrderSuccess', { order: mockOrder, isOffline: true });
      return;
    }

    // Online Flow
    try {
      const order = await ShopApiHandler.checkout(orderPayload);
      dispatch(
        addOrder({
          ...order,
          items: cartItems.map((i) => ({
            title: i.product.name,
            quantity: i.quantity,
            image: i.product.image,
            price: i.product.finalPrice,
          })),
        })
      );
      dispatch(clearCart());
      setIsSubmitting(false);
      showSuccess('Order placed successfully!');

      navigation.replace('OrderSuccess', { order, isOffline: false });
    } catch (err) {
      setIsSubmitting(false);
      showError((err as Error).message);
    }
  };

  const paymentOptions: { key: PaymentMethod; label: string; sub: string; icon: keyof typeof Ionicons.glyphMap }[] = [
    { key: 'UPI', label: 'UPI (GPay / PhonePe / Paytm)', sub: 'Fast & Secure Instant Payment', icon: 'phone-portrait-outline' },
    { key: 'Card', label: 'Credit / Debit Cards', sub: 'Visa, Mastercard, RuPay', icon: 'card-outline' },
    { key: 'NetBanking', label: 'Net Banking', sub: 'All Indian Major Banks', icon: 'business-outline' },
    { key: 'COD', label: 'Cash on Delivery (COD)', sub: 'Pay with cash upon arrival', icon: 'cash-outline' },
  ];

  return (
    <ScreenContainer testID="checkout-screen">
      <Header
        title={t('shop_checkout')}
        showBack
        onBack={() => navigation.goBack()}
      />

      <KeyboardAvoidingView
        style={styles.flex1}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          {/* Shipping Address Selector */}
          <View
            style={[
              styles.sectionCard,
              {
                backgroundColor: colors.card,
                borderColor: colors.borderSubtle,
                borderRadius: borderRadius.md,
              },
              shadows.subtle,
            ]}
          >
            <View style={styles.sectionHeader}>
              <Ionicons name="location-outline" size={20} color={colors.primary} />
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Delivery Address</Text>
            </View>

            {SAMPLE_ADDRESSES.map((addr) => {
              const isSelected = selectedAddressId === addr.id;
              return (
                <TouchableOpacity
                  key={addr.id}
                  style={[
                    styles.addressItem,
                    {
                      borderColor: isSelected ? colors.primary : colors.borderSubtle,
                      backgroundColor: isSelected ? colors.surfaceMuted : 'transparent',
                      borderRadius: borderRadius.sm,
                    },
                  ]}
                  onPress={() => setSelectedAddressId(addr.id)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                >
                  <View style={styles.radioCol}>
                    <Ionicons
                      name={isSelected ? 'radio-button-on' : 'radio-button-off'}
                      size={20}
                      color={isSelected ? colors.primary : colors.textMuted}
                    />
                  </View>
                  <View style={styles.addressInfo}>
                    <Text style={[styles.addressLabel, { color: colors.text }]}>{addr.label}</Text>
                    <Text style={[styles.addressPerson, { color: colors.textSecondary }]}>
                      {addr.fullName} ({addr.phone})
                    </Text>
                    <Text style={[styles.addressStreet, { color: colors.textMuted }]}>
                      {addr.street}, {addr.city} - {addr.postalCode}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Payment Method Selector */}
          <View
            style={[
              styles.sectionCard,
              {
                backgroundColor: colors.card,
                borderColor: colors.borderSubtle,
                borderRadius: borderRadius.md,
              },
              shadows.subtle,
            ]}
          >
            <View style={styles.sectionHeader}>
              <Ionicons name="wallet-outline" size={20} color={colors.primary} />
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Payment Method</Text>
            </View>

            {paymentOptions.map((opt) => {
              const isSelected = paymentMethod === opt.key;
              return (
                <TouchableOpacity
                  key={opt.key}
                  style={[
                    styles.paymentItem,
                    {
                      borderColor: isSelected ? colors.primary : colors.borderSubtle,
                      backgroundColor: isSelected ? colors.surfaceMuted : 'transparent',
                      borderRadius: borderRadius.sm,
                    },
                  ]}
                  onPress={() => setPaymentMethod(opt.key)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                >
                  <View style={styles.radioCol}>
                    <Ionicons
                      name={isSelected ? 'radio-button-on' : 'radio-button-off'}
                      size={20}
                      color={isSelected ? colors.primary : colors.textMuted}
                    />
                  </View>
                  <Ionicons
                    name={opt.icon}
                    size={22}
                    color={isSelected ? colors.primary : colors.textSecondary}
                    style={styles.paymentIcon}
                  />
                  <View style={styles.paymentInfo}>
                    <Text style={[styles.paymentLabel, { color: colors.text }]}>{opt.label}</Text>
                    <Text style={[styles.paymentSub, { color: colors.textMuted }]}>{opt.sub}</Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Order Items Review Summary */}
          <View
            style={[
              styles.sectionCard,
              {
                backgroundColor: colors.card,
                borderColor: colors.borderSubtle,
                borderRadius: borderRadius.md,
              },
              shadows.subtle,
            ]}
          >
            <Text style={[styles.sectionTitle, { color: colors.text, marginBottom: 10 }]}>
              Order Summary ({cartItems.length} Products)
            </Text>

            {cartItems.slice(0, 3).map((item) => (
              <View key={item.product.id} style={styles.summaryItemRow}>
                <Text style={[styles.summaryItemName, { color: colors.text }]} numberOfLines={1}>
                  {item.quantity}x {item.product.name}
                </Text>
                <Text style={[styles.summaryItemPrice, { color: colors.text }]}>
                  {formatCurrency(item.product.finalPrice * item.quantity)}
                </Text>
              </View>
            ))}

            {cartItems.length > 3 && (
              <Text style={[styles.moreItemsText, { color: colors.textMuted }]}>
                +{cartItems.length - 3} more items in this order
              </Text>
            )}

            <View style={[styles.divider, { backgroundColor: colors.borderSubtle }]} />

            <View style={styles.summaryTotalRow}>
              <Text style={[styles.totalLabel, { color: colors.text }]}>Total Payable</Text>
              <Text style={[styles.totalAmount, { color: colors.primary }]}>
                {formatCurrency(totalAmount)}
              </Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Sticky Place Order Bar */}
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
        <Button
          title={isSubmitting ? 'Securing Your Order...' : `Pay & Place Order (${formatCurrency(totalAmount)})`}
          variant="primary"
          size="lg"
          loading={isSubmitting}
          disabled={isSubmitting}
          onPress={handlePlaceOrder}
          rightIcon={
            !isSubmitting ? (
              <Ionicons name="shield-checkmark-outline" size={20} color="#FFFFFF" />
            ) : undefined
          }
          style={styles.fullWidth}
          testID="place-order-btn"
        />
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  flex1: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 90,
  },
  sectionCard: {
    padding: 16,
    borderWidth: 1,
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
    gap: 8,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  addressItem: {
    flexDirection: 'row',
    padding: 12,
    borderWidth: 1,
    marginBottom: 10,
    alignItems: 'flex-start',
  },
  radioCol: {
    marginRight: 10,
    marginTop: 2,
  },
  addressInfo: {
    flex: 1,
  },
  addressLabel: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 2,
  },
  addressPerson: {
    fontSize: 12,
    marginBottom: 2,
  },
  addressStreet: {
    fontSize: 11,
    lineHeight: 16,
  },
  paymentItem: {
    flexDirection: 'row',
    padding: 12,
    borderWidth: 1,
    marginBottom: 10,
    alignItems: 'center',
  },
  paymentIcon: {
    marginRight: 10,
  },
  paymentInfo: {
    flex: 1,
  },
  paymentLabel: {
    fontSize: 13,
    fontWeight: '700',
  },
  paymentSub: {
    fontSize: 11,
    marginTop: 1,
  },
  summaryItemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  summaryItemName: {
    flex: 1,
    fontSize: 12,
    marginRight: 8,
  },
  summaryItemPrice: {
    fontSize: 12,
    fontWeight: '600',
  },
  moreItemsText: {
    fontSize: 11,
    fontStyle: 'italic',
    marginTop: 2,
  },
  divider: {
    height: 1,
    marginVertical: 12,
  },
  summaryTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: 14,
    fontWeight: '700',
  },
  totalAmount: {
    fontSize: 18,
    fontWeight: '700',
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 14,
    borderTopWidth: 1,
  },
  fullWidth: {
    width: '100%',
  },
});
