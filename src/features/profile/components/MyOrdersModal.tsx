import React from 'react';
import {
  Modal as RNModal,
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { RootState } from '../../../app/store/rootReducer';
import { selectOrdersList, OrderRecord } from '../../shop/store/cartSlice';
import { useTheme } from '../../../core/theme';
import { useToast } from '../../../components/feedback/ToastContext';
import { formatDate } from '../../../core/utils/dateUtils';
import { formatCurrency } from '../../../core/utils/currencyUtils';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { EmptyState } from '../../../components/feedback/EmptyState';

export interface MyOrdersModalProps {
  visible: boolean;
  onClose: () => void;
  onNavigateToShop?: () => void;
}

export const MyOrdersModal: React.FC<MyOrdersModalProps> = ({
  visible,
  onClose,
  onNavigateToShop,
}) => {
  const { colors, borderRadius, shadows } = useTheme();
  const { showSuccess, showInfo } = useToast();
  const orders = useSelector((state: RootState) => selectOrdersList(state));

  const handleTrackOrder = (order: OrderRecord) => {
    showInfo(`Tracking #${order.trackingNumber}: Shipment in transit with courier partner.`);
  };

  const handleReorder = (order: OrderRecord) => {
    showSuccess(`Items from Order #${order.orderId} added to your cart.`);
    onClose();
    if (onNavigateToShop) {
      onNavigateToShop();
    }
  };

  return (
    <RNModal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <SafeAreaView edges={['top', 'bottom']} style={styles.safeContainer}>
          <View
            style={[
              styles.modalContent,
              {
                backgroundColor: colors.surface,
                borderRadius: borderRadius.lg,
                borderColor: colors.borderSubtle,
              },
              shadows.floating,
            ]}
          >
            {/* Header */}
            <View style={[styles.header, { borderBottomColor: colors.borderSubtle }]}>
              <View style={styles.headerTitleCol}>
                <Text style={[styles.headerTitle, { color: colors.text }]}>My Orders</Text>
                <Text style={[styles.headerSub, { color: colors.textMuted }]}>
                  {orders.length} Ayurvedic Formulation Order{orders.length === 1 ? '' : 's'}
                </Text>
              </View>

              <TouchableOpacity
                onPress={onClose}
                style={styles.closeBtn}
                accessibilityRole="button"
                accessibilityLabel="Close orders modal"
              >
                <Ionicons name="close" size={24} color={colors.text} />
              </TouchableOpacity>
            </View>

            {orders.length === 0 ? (
              <View style={styles.emptyContainer}>
                <EmptyState
                  icon="bag-handle-outline"
                  title="No Orders Placed Yet"
                  message="Explore genuine Ayurvedic wellness remedies crafted with pure herbs."
                  actionLabel="Start Shopping"
                  onAction={() => {
                    onClose();
                    if (onNavigateToShop) onNavigateToShop();
                  }}
                />
              </View>
            ) : (
              <ScrollView
                contentContainerStyle={styles.scrollBody}
                showsVerticalScrollIndicator={false}
              >
                {orders.map((order) => {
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
                        shadows.subtle,
                      ]}
                    >
                      {/* Order Card Header */}
                      <View style={styles.orderCardHeader}>
                        <View>
                          <Text style={[styles.orderIdText, { color: colors.text }]}>
                            #{order.orderId}
                          </Text>
                          <Text style={[styles.orderDateText, { color: colors.textMuted }]}>
                            Placed on {formatDate(order.placedAt)}
                          </Text>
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

                      {/* Items List */}
                      {order.items && order.items.length > 0 ? (
                        <View style={styles.itemsList}>
                          {order.items.map((item, idx) => (
                            <View key={idx} style={styles.itemRow}>
                              {item.image ? (
                                <Image
                                  source={{ uri: item.image }}
                                  style={[styles.itemImg, { borderRadius: borderRadius.sm }]}
                                  resizeMode="cover"
                                />
                              ) : (
                                <View
                                  style={[
                                    styles.itemImgPlaceholder,
                                    { backgroundColor: colors.surfaceMuted, borderRadius: borderRadius.sm },
                                  ]}
                                >
                                  <Ionicons name="leaf" size={18} color={colors.primary} />
                                </View>
                              )}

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

                      {/* Tracking and Total */}
                      <View style={styles.orderFooterRow}>
                        <View style={styles.trackingCol}>
                          <Text style={[styles.trackingLabel, { color: colors.textMuted }]}>
                            Tracking No.
                          </Text>
                          <Text style={[styles.trackingVal, { color: colors.secondaryDark }]}>
                            {order.trackingNumber}
                          </Text>
                        </View>

                        <View style={styles.totalCol}>
                          <Text style={[styles.totalLabel, { color: colors.textMuted }]}>
                            Total Paid
                          </Text>
                          <Text style={[styles.totalVal, { color: colors.primary }]}>
                            {formatCurrency(order.totalAmount)}
                          </Text>
                        </View>
                      </View>

                      {/* Action Buttons */}
                      <View style={styles.orderActionsRow}>
                        <Button
                          title="Track Package"
                          variant="outline"
                          size="sm"
                          onPress={() => handleTrackOrder(order)}
                          leftIcon={<Ionicons name="navigate-outline" size={15} color={colors.primary} />}
                          style={styles.trackBtn}
                        />

                        <Button
                          title="Reorder"
                          variant="secondary"
                          size="sm"
                          onPress={() => handleReorder(order)}
                          leftIcon={<Ionicons name="repeat-outline" size={15} color={colors.text} />}
                          style={styles.reorderBtn}
                        />
                      </View>
                    </View>
                  );
                })}
              </ScrollView>
            )}
          </View>
        </SafeAreaView>
      </View>
    </RNModal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    justifyContent: 'flex-end',
  },
  safeContainer: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalContent: {
    maxHeight: '90%',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderWidth: 1,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  headerTitleCol: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  headerSub: {
    fontSize: 12,
    marginTop: 2,
  },
  closeBtn: {
    padding: 4,
  },
  emptyContainer: {
    padding: 30,
  },
  scrollBody: {
    padding: 16,
    paddingBottom: 30,
    gap: 14,
  },
  orderCard: {
    padding: 14,
    borderWidth: 1,
  },
  orderCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  orderIdText: {
    fontSize: 14,
    fontWeight: '700',
  },
  orderDateText: {
    fontSize: 11,
    marginTop: 2,
  },
  divider: {
    height: 1,
    marginVertical: 10,
  },
  itemsList: {
    gap: 10,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  itemImg: {
    width: 44,
    height: 44,
  },
  itemImgPlaceholder: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemMeta: {
    marginLeft: 10,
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
  orderFooterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: 12,
  },
  trackingCol: {
    flex: 1,
  },
  trackingLabel: {
    fontSize: 11,
  },
  trackingVal: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 1,
  },
  totalCol: {
    alignItems: 'flex-end',
  },
  totalLabel: {
    fontSize: 11,
  },
  totalVal: {
    fontSize: 15,
    fontWeight: '700',
    marginTop: 1,
  },
  orderActionsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  trackBtn: {
    flex: 1,
  },
  reorderBtn: {
    flex: 1,
  },
});
