import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { OrderConfirmation } from '../../../mocks/handlers/shopApiHandler';
import { useTheme } from '../../../core/theme';
import { useTranslation } from '../../../core/i18n/i18n';
import { formatDate } from '../../../core/utils/dateUtils';
import { formatCurrency } from '../../../core/utils/currencyUtils';
import { ScreenContainer } from '../../../components/layout/ScreenContainer';
import { Button } from '../../../components/ui/Button';
import { Badge } from '../../../components/ui/Badge';

export interface OrderSuccessScreenProps {
  route: { params: { order: OrderConfirmation; isOffline?: boolean } };
  navigation: any;
}

export const OrderSuccessScreen: React.FC<OrderSuccessScreenProps> = ({
  route,
  navigation,
}) => {
  const { order, isOffline } = route.params;
  const { colors, borderRadius, shadows } = useTheme();
  const { t } = useTranslation();

  const handleContinueShopping = () => {
    navigation.reset({
      index: 0,
      routes: [{ name: 'ProductCatalog' }],
    });
  };

  const handleBackToDashboard = () => {
    navigation.reset({
      index: 0,
      routes: [{ name: 'ProductCatalog' }],
    });
    navigation.navigate('HomeTab');
  };

  return (
    <ScreenContainer showOfflineBanner={false} testID="order-success-screen">
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Status Icon */}
        <View
          style={[
            styles.iconWrapper,
            {
              backgroundColor: isOffline ? '#FEF3C7' : colors.successLight,
              borderRadius: borderRadius.full,
            },
          ]}
        >
          <Ionicons
            name={isOffline ? 'cloud-upload' : 'checkmark-done-circle'}
            size={60}
            color={isOffline ? '#D97706' : colors.success}
          />
        </View>

        <Text style={[styles.title, { color: colors.text }]}>
          {isOffline ? 'Order Queued for Sync' : t('shop_orderPlaced')}
        </Text>

        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          {isOffline
            ? 'Your order is safely stored offline and will be processed immediately once your connection is restored.'
            : 'Thank you for choosing pure, authentic Ayurvedic wellness with Amrutam.'}
        </Text>

        <View style={styles.badgeRow}>
          <Badge
            label={isOffline ? 'Pending Synchronization' : 'Order Confirmed'}
            variant={isOffline ? 'pending' : 'success'}
            size="md"
          />
        </View>

        {/* Order Details Card */}
        <View
          style={[
            styles.detailsCard,
            {
              backgroundColor: colors.card,
              borderRadius: borderRadius.lg,
              borderColor: colors.borderSubtle,
            },
            shadows.card,
          ]}
        >
          <View style={styles.detailRow}>
            <Text style={[styles.detailLabel, { color: colors.textMuted }]}>Order ID</Text>
            <Text style={[styles.detailValue, { color: colors.text }]}>{order.orderId}</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={[styles.detailLabel, { color: colors.textMuted }]}>Tracking Number</Text>
            <Text style={[styles.detailValue, { color: colors.secondaryDark }]}>
              {order.trackingNumber}
            </Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={[styles.detailLabel, { color: colors.textMuted }]}>Items Ordered</Text>
            <Text style={[styles.detailValue, { color: colors.text }]}>
              {order.itemsCount} Ayurvedic remedies
            </Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={[styles.detailLabel, { color: colors.textMuted }]}>Estimated Delivery</Text>
            <Text style={[styles.detailValue, { color: colors.primary, fontWeight: '700' }]}>
              {formatDate(order.estimatedDeliveryDate)}
            </Text>
          </View>

          <View style={[styles.divider, { backgroundColor: colors.borderSubtle }]} />

          <View style={styles.detailRow}>
            <Text style={[styles.totalLabel, { color: colors.text }]}>Total Amount Paid</Text>
            <Text style={[styles.totalVal, { color: colors.primary }]}>
              {formatCurrency(order.totalAmount)}
            </Text>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionsContainer}>
          <Button
            title="Continue Shopping"
            variant="primary"
            size="lg"
            onPress={handleContinueShopping}
            style={styles.actionBtn}
            testID="continue-shopping-btn"
          />

          <Button
            title="Back to Dashboard"
            variant="outline"
            size="md"
            onPress={handleBackToDashboard}
            style={styles.actionBtn}
          />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    padding: 20,
    alignItems: 'center',
  },
  iconWrapper: {
    width: 96,
    height: 96,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 24,
    marginBottom: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 320,
    marginBottom: 12,
  },
  badgeRow: {
    marginBottom: 20,
  },
  detailsCard: {
    width: '100%',
    padding: 18,
    borderWidth: 1,
    marginBottom: 24,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  detailLabel: {
    fontSize: 13,
  },
  detailValue: {
    fontSize: 13,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    marginVertical: 12,
  },
  totalLabel: {
    fontSize: 14,
    fontWeight: '700',
  },
  totalVal: {
    fontSize: 18,
    fontWeight: '700',
  },
  actionsContainer: {
    width: '100%',
  },
  actionBtn: {
    width: '100%',
    marginBottom: 10,
  },
});
