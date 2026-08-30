import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { RootState } from '../../../app/store/rootReducer';
import { selectOrdersList, OrderRecord } from '../../shop/store/cartSlice';
import { useTheme } from '../../../core/theme';
import { useToast } from '../../../components/feedback/ToastContext';
import { formatDate } from '../../../core/utils/dateUtils';
import { formatCurrency } from '../../../core/utils/currencyUtils';
import { ScreenContainer } from '../../../components/layout/ScreenContainer';
import { Header } from '../../../components/layout/Header';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { EmptyState } from '../../../components/feedback/EmptyState';
import { ProductImage } from '../../../components/ui/ProductImage';

type OrderFilterStatus = 'all' | 'confirmed' | 'processing' | 'delivered';

export const OrdersScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { colors, borderRadius, shadows } = useTheme();
  const { showSuccess, showInfo } = useToast();
  const orders = useSelector((state: RootState) => selectOrdersList(state));

  const [selectedFilter, setSelectedFilter] = useState<OrderFilterStatus>('all');

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const isDelivered = new Date(order.estimatedDeliveryDate).getTime() < Date.now();
      if (selectedFilter === 'all') return true;
      if (selectedFilter === 'delivered') return isDelivered;
      if (selectedFilter === 'processing') return order.status === 'processing' && !isDelivered;
      if (selectedFilter === 'confirmed') return order.status === 'confirmed' && !isDelivered;
      return true;
    });
  }, [orders, selectedFilter]);

  const deliveredCount = useMemo(() => {
    return orders.filter((o) => new Date(o.estimatedDeliveryDate).getTime() < Date.now()).length;
  }, [orders]);

  const activeCount = orders.length - deliveredCount;

  const handleTrackOrder = (order: OrderRecord) => {
    showInfo(`Tracking #${order.trackingNumber}: Package processed & in transit with express courier.`);
  };

  const handleReorder = (order: OrderRecord) => {
    showSuccess(`Order #${order.orderId} contents prepared. Redirecting to herbal store.`);
    navigation.navigate('ShopTab');
  };

  return (
    <ScreenContainer testID="orders-screen">
      <Header
        title="My Orders"
        showBack
        onBack={() => navigation.goBack()}
        rightIcon={
          <TouchableOpacity
            onPress={() => navigation.navigate('ShopTab')}
            style={styles.headerRightBtn}
            accessibilityRole="button"
            accessibilityLabel="Go to shop"
          >
            <Ionicons name="cart-outline" size={22} color={colors.primary} />
          </TouchableOpacity>
        }
      />

      {/* Summary KPI Bar */}
      <View
        style={[
          styles.summaryBar,
          {
            backgroundColor: colors.card,
            borderColor: colors.borderSubtle,
            borderRadius: borderRadius.md,
          },
          shadows.subtle,
        ]}
      >
        <View style={styles.kpiItem}>
          <View style={styles.kpiHeaderRow}>
            <Ionicons name="cube-outline" size={14} color={colors.primary} />
            <Text style={[styles.kpiNum, { color: colors.primary }]}>{orders.length}</Text>
          </View>
          <Text style={[styles.kpiLabel, { color: colors.textMuted }]}>Total Orders</Text>
        </View>

        <View style={[styles.kpiDivider, { backgroundColor: colors.borderSubtle }]} />

        <View style={styles.kpiItem}>
          <View style={styles.kpiHeaderRow}>
            <Ionicons name="time-outline" size={14} color={colors.secondaryDark} />
            <Text style={[styles.kpiNum, { color: colors.secondaryDark }]}>{activeCount}</Text>
          </View>
          <Text style={[styles.kpiLabel, { color: colors.textMuted }]}>In Progress</Text>
        </View>

        <View style={[styles.kpiDivider, { backgroundColor: colors.borderSubtle }]} />

        <View style={styles.kpiItem}>
          <View style={styles.kpiHeaderRow}>
            <Ionicons name="checkmark-done-circle-outline" size={14} color="#2E7D32" />
            <Text style={[styles.kpiNum, { color: '#2E7D32' }]}>{deliveredCount}</Text>
          </View>
          <Text style={[styles.kpiLabel, { color: colors.textMuted }]}>Delivered</Text>
        </View>
      </View>

      {/* Filter Tabs */}
      <View style={[styles.filterTabsRow, { borderBottomColor: colors.borderSubtle }]}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
          {[
            { key: 'all', label: `All (${orders.length})` },
            { key: 'confirmed', label: 'Confirmed' },
            { key: 'processing', label: 'Processing' },
            { key: 'delivered', label: `Delivered (${deliveredCount})` },
          ].map((tab) => {
            const isSelected = selectedFilter === tab.key;
            return (
              <TouchableOpacity
                key={tab.key}
                style={[
                  styles.filterTab,
                  {
                    backgroundColor: isSelected ? colors.primary : colors.surfaceMuted,
                    borderRadius: borderRadius.full,
                  },
                ]}
                onPress={() => setSelectedFilter(tab.key as OrderFilterStatus)}
              >
                <Text
                  style={[
                    styles.filterTabText,
                    { color: isSelected ? '#FFFFFF' : colors.textSecondary },
                  ]}
                >
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <View style={styles.emptyContainer}>
          <EmptyState
            icon="bag-handle-outline"
            title="No Orders Found"
            message={
              selectedFilter === 'all'
                ? 'Your order history is empty. Discover authentic Ayurvedic wellness formulations crafted for holistic health.'
                : `No orders currently matching the "${selectedFilter}" status.`
            }
            actionLabel="Explore Herbal Store"
            onAction={() => navigation.navigate('ShopTab')}
          />
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollBody}
        >
          {filteredOrders.map((order) => {
            const isDelivered = new Date(order.estimatedDeliveryDate).getTime() < Date.now();

            return (
              <View
                key={order.orderId}
                style={[
                  styles.orderCard,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.borderSubtle,
                    borderRadius: borderRadius.md,
                  },
                  shadows.card,
                ]}
              >
                {/* Header */}
                <View style={styles.orderHeader}>
                  <View>
                    <View style={styles.orderIdRow}>
                      <Ionicons name="receipt-outline" size={16} color={colors.primary} />
                      <Text style={[styles.orderId, { color: colors.text }]}>
                        #{order.orderId}
                      </Text>
                    </View>
                    <View style={styles.orderDateRow}>
                      <Ionicons name="calendar-outline" size={12} color={colors.textMuted} />
                      <Text style={[styles.orderDate, { color: colors.textMuted }]}>
                        Placed on {formatDate(order.placedAt)}
                      </Text>
                    </View>
                  </View>

                  <Badge
                    label={
                      isDelivered
                        ? 'Delivered'
                        : order.status === 'processing'
                        ? 'Processing'
                        : 'Order Confirmed'
                    }
                    variant={isDelivered ? 'success' : order.status === 'processing' ? 'pending' : 'info'}
                    size="sm"
                  />
                </View>

                <View style={[styles.divider, { backgroundColor: colors.borderSubtle }]} />

                {/* Items */}
                {order.items && order.items.length > 0 ? (
                  <View style={styles.itemsList}>
                    {order.items.map((item, idx) => (
                      <View key={idx} style={styles.itemRow}>
                        <ProductImage
                          uri={item.image}
                          style={[styles.itemImg, { borderRadius: borderRadius.sm }]}
                          resizeMode="cover"
                          fallbackText={item.title}
                          iconSize={16}
                        />

                        <View style={styles.itemMeta}>
                          <Text style={[styles.itemTitle, { color: colors.text }]} numberOfLines={2}>
                            {item.title}
                          </Text>
                          <Text style={[styles.itemSub, { color: colors.textMuted }]}>
                            Qty: {item.quantity} • {formatCurrency(item.price)}
                          </Text>
                        </View>
                      </View>
                    ))}
                  </View>
                ) : (
                  <View style={styles.itemMeta}>
                    <Text style={[styles.itemTitle, { color: colors.text }]}>
                      {order.itemsCount} Ayurvedic Remedies
                    </Text>
                  </View>
                )}

                <View style={[styles.divider, { backgroundColor: colors.borderSubtle }]} />

                {/* Tracking & Total Info */}
                <View style={styles.orderFooter}>
                  <View style={styles.trackingInfo}>
                    <View style={styles.metaLabelRow}>
                      <Ionicons name="barcode-outline" size={13} color={colors.secondaryDark} />
                      <Text style={[styles.trackingLabel, { color: colors.textMuted }]}>
                        Tracking ID:
                      </Text>
                    </View>
                    <Text style={[styles.trackingNumber, { color: colors.secondaryDark }]}>
                      {order.trackingNumber}
                    </Text>
                  </View>

                  <View style={styles.totalInfo}>
                    <View style={styles.metaLabelRow}>
                      <Ionicons name="wallet-outline" size={13} color={colors.primary} />
                      <Text style={[styles.totalLabel, { color: colors.textMuted }]}>Total Amount</Text>
                    </View>
                    <Text style={[styles.totalAmount, { color: colors.primary }]}>
                      {formatCurrency(order.totalAmount)}
                    </Text>
                  </View>
                </View>

                {/* Action Buttons */}
                <View style={styles.actionsRow}>
                  <Button
                    title="Track Order"
                    variant="outline"
                    size="sm"
                    onPress={() => handleTrackOrder(order)}
                    leftIcon={<Ionicons name="navigate-outline" size={15} color={colors.primary} />}
                    style={styles.actionBtn}
                  />

                  <Button
                    title="Reorder"
                    variant="secondary"
                    size="sm"
                    onPress={() => handleReorder(order)}
                    leftIcon={<Ionicons name="repeat-outline" size={15} color={colors.text} />}
                    style={styles.actionBtn}
                  />
                </View>
              </View>
            );
          })}
        </ScrollView>
      )}
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  headerRightBtn: {
    padding: 6,
  },
  summaryBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    marginHorizontal: 16,
    marginTop: 10,
    marginBottom: 8,
    paddingVertical: 12,
    borderWidth: 1,
  },
  kpiItem: {
    alignItems: 'center',
    flex: 1,
  },
  kpiHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  kpiNum: {
    fontSize: 18,
    fontWeight: '700',
  },
  kpiLabel: {
    fontSize: 11,
    marginTop: 2,
  },
  kpiDivider: {
    width: 1,
    height: 24,
  },
  filterTabsRow: {
    borderBottomWidth: 1,
    paddingVertical: 8,
    marginBottom: 8,
  },
  filterScroll: {
    paddingHorizontal: 16,
    gap: 8,
  },
  filterTab: {
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  filterTabText: {
    fontSize: 12,
    fontWeight: '600',
  },
  scrollBody: {
    padding: 16,
    paddingBottom: 40,
    gap: 14,
  },
  emptyContainer: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
  },
  orderCard: {
    padding: 16,
    borderWidth: 1,
  },
  orderHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  orderIdRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  orderId: {
    fontSize: 14,
    fontWeight: '700',
  },
  orderDateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 3,
  },
  orderDate: {
    fontSize: 11,
  },
  divider: {
    height: 1,
    marginVertical: 12,
  },
  itemsList: {
    gap: 10,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  itemImg: {
    width: 46,
    height: 46,
  },
  itemImgPlaceholder: {
    width: 46,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemMeta: {
    marginLeft: 12,
    flex: 1,
  },
  itemTitle: {
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 17,
  },
  itemSub: {
    fontSize: 11,
    marginTop: 2,
  },
  orderFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: 12,
  },
  trackingInfo: {
    flex: 1,
  },
  metaLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  trackingLabel: {
    fontSize: 11,
  },
  trackingNumber: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  totalInfo: {
    alignItems: 'flex-end',
  },
  totalLabel: {
    fontSize: 11,
  },
  totalAmount: {
    fontSize: 15,
    fontWeight: '700',
    marginTop: 2,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  actionBtn: {
    flex: 1,
  },
});
