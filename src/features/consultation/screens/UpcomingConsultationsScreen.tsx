import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { RootState } from '../../../app/store/rootReducer';
import { cancelBooking } from '../store/consultationSlice';
import { enqueueOperation } from '../../../core/sync/syncSlice';
import { BookingRecord } from '../../../mocks/handlers/doctorApiHandler';
import { useTheme } from '../../../core/theme';
import { useTranslation } from '../../../core/i18n/i18n';
import { useNetworkStatus } from '../../../core/network/useNetworkStatus';
import { useToast } from '../../../components/feedback/ToastContext';
import { generateIdempotencyKey } from '../../../core/utils/idGenerator';
import { formatDate, formatTime } from '../../../core/utils/dateUtils';
import { formatCurrency } from '../../../core/utils/currencyUtils';
import { ScreenContainer } from '../../../components/layout/ScreenContainer';
import { Header } from '../../../components/layout/Header';
import { Avatar } from '../../../components/ui/Avatar';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { EmptyState } from '../../../components/feedback/EmptyState';
import { ConsultationDetailModal } from '../components/ConsultationDetailModal';

type BookingTab = 'all' | 'upcoming' | 'pending_sync' | 'cancelled';

export const UpcomingConsultationsScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const dispatch = useDispatch();
  const { colors, borderRadius, shadows } = useTheme();
  const { t } = useTranslation();
  const { isOnline } = useNetworkStatus();
  const { showSuccess, showInfo } = useToast();

  const bookings = useSelector((state: RootState) => state.consultation.bookings);
  const [selectedTab, setSelectedTab] = useState<BookingTab>('upcoming');
  const [selectedBookingForDetails, setSelectedBookingForDetails] = useState<BookingRecord | null>(null);

  const filteredBookings = bookings.filter((b) => {
    if (selectedTab === 'all') return true;
    if (selectedTab === 'upcoming') return b.status === 'confirmed' || b.status === 'pending_sync';
    if (selectedTab === 'pending_sync') return b.status === 'pending_sync';
    if (selectedTab === 'cancelled') return b.status === 'cancelled';
    return true;
  });

  const handleCancelBooking = (booking: BookingRecord) => {
    Alert.alert(
      'Cancel Appointment',
      `Are you sure you want to cancel your consultation with ${booking.doctorName}?`,
      [
        { text: 'No, Keep Appointment', style: 'cancel' },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: () => {
            const idempotencyKey = generateIdempotencyKey('cancel_booking', booking.id);
            dispatch(cancelBooking(booking.id));

            if (!isOnline) {
              dispatch(
                enqueueOperation({
                  type: 'CANCEL_CONSULTATION',
                  idempotencyKey,
                  payload: {
                    bookingId: booking.id,
                    idempotencyKey,
                  },
                  maxRetries: 3,
                })
              );
              showInfo('Cancellation queued for synchronization');
            } else {
              showSuccess('Consultation cancelled successfully');
            }
          },
        },
      ]
    );
  };

  const renderBookingItem = ({ item }: { item: BookingRecord }) => {
    const isPending = item.status === 'pending_sync';
    const isCancelled = item.status === 'cancelled';

    return (
      <TouchableOpacity
        style={[
          styles.bookingCard,
          {
            backgroundColor: colors.card,
            borderRadius: borderRadius.md,
            borderColor: colors.borderSubtle,
          },
          shadows.card,
        ]}
        onPress={() => setSelectedBookingForDetails(item)}
        activeOpacity={0.9}
      >
        <View style={styles.cardHeader}>
          <Avatar uri={item.doctorAvatar} name={item.doctorName} size={46} />
          <View style={styles.doctorInfo}>
            <Text style={[styles.docName, { color: colors.text }]}>{item.doctorName}</Text>
            <Text style={[styles.docSpec, { color: colors.secondaryDark }]}>
              {item.doctorSpecialization}
            </Text>
          </View>
          <Badge
            label={
              isPending
                ? 'Pending Sync'
                : isCancelled
                ? 'Cancelled'
                : 'Confirmed'
            }
            variant={isPending ? 'pending' : isCancelled ? 'error' : 'success'}
            size="sm"
          />
        </View>

        <View style={[styles.divider, { backgroundColor: colors.borderSubtle }]} />

        <View style={styles.detailsGrid}>
          <View style={styles.detailItem}>
            <Ionicons name="calendar-outline" size={16} color={colors.primary} />
            <Text style={[styles.detailText, { color: colors.text }]}>
              {formatDate(item.date)}
            </Text>
          </View>

          <View style={styles.detailItem}>
            <Ionicons name="time-outline" size={16} color={colors.primary} />
            <Text style={[styles.detailText, { color: colors.text }]}>
              {formatTime(item.time)} ({item.period})
            </Text>
          </View>

          <View style={styles.detailItem}>
            <Ionicons name="person-outline" size={16} color={colors.textMuted} />
            <Text style={[styles.detailText, { color: colors.textSecondary }]}>
              {item.patientName}
            </Text>
          </View>

          <View style={styles.detailItem}>
            <Ionicons name="cash-outline" size={16} color={colors.success} />
            <Text style={[styles.detailText, { color: colors.text, fontWeight: '600' }]}>
              {formatCurrency(item.fee)}
            </Text>
          </View>
        </View>

        {/* Card Actions: Details on the left, Cancel icon button on the right */}
        <View style={styles.cardActions}>
          <Button
            title="Consultation Details"
            variant="outline"
            size="sm"
            leftIcon={<Ionicons name="information-circle-outline" size={16} color={colors.primary} />}
            onPress={() => setSelectedBookingForDetails(item)}
            style={styles.detailsBtn}
          />

          {!isCancelled && (
            <TouchableOpacity
              style={[
                styles.cancelIconBtn,
                {
                  backgroundColor: colors.errorLight,
                  borderColor: colors.error,
                  borderRadius: borderRadius.sm,
                },
              ]}
              onPress={() => handleCancelBooking(item)}
              accessibilityRole="button"
              accessibilityLabel={`Cancel consultation with ${item.doctorName}`}
            >
              <Ionicons name="trash-outline" size={18} color={colors.error} />
            </TouchableOpacity>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  const tabs: { key: BookingTab; label: string; count: number }[] = [
    {
      key: 'upcoming',
      label: 'Upcoming',
      count: bookings.filter((b) => b.status === 'confirmed' || b.status === 'pending_sync').length,
    },
    {
      key: 'pending_sync',
      label: 'Pending Sync',
      count: bookings.filter((b) => b.status === 'pending_sync').length,
    },
    {
      key: 'cancelled',
      label: 'Cancelled',
      count: bookings.filter((b) => b.status === 'cancelled').length,
    },
    { key: 'all', label: 'All', count: bookings.length },
  ];

  return (
    <ScreenContainer testID="upcoming-consultations-screen">
      <Header
        title={t('consult_upcomingTitle')}
        showBack
        onBack={() => navigation.goBack()}
        rightIcon={
          <TouchableOpacity
            onPress={() => navigation.navigate('DoctorList')}
            accessibilityRole="button"
            accessibilityLabel="Book new consultation"
          >
            <Ionicons name="add-circle" size={24} color={colors.primary} />
          </TouchableOpacity>
        }
      />

      {/* Scrollable Tabs */}
      <View style={[styles.tabBarWrapper, { borderBottomColor: colors.borderSubtle }]}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabBar}
        >
          {tabs.map((tab) => {
            const isSelected = selectedTab === tab.key;
            return (
              <TouchableOpacity
                key={tab.key}
                onPress={() => setSelectedTab(tab.key)}
                style={[
                  styles.tabItem,
                  isSelected && [styles.tabItemActive, { borderBottomColor: colors.primary }],
                ]}
                accessibilityRole="tab"
                accessibilityState={{ selected: isSelected }}
              >
                <Text
                  style={[
                    styles.tabText,
                    { color: isSelected ? colors.primary : colors.textMuted },
                    isSelected && styles.tabTextActive,
                  ]}
                >
                  {tab.label} ({tab.count})
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Bookings List */}
      <FlatList
        data={filteredBookings}
        keyExtractor={(item) => item.id}
        renderItem={renderBookingItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <EmptyState
            icon="calendar-outline"
            title="No Consultations Found"
            message={
              selectedTab === 'pending_sync'
                ? 'No offline bookings pending synchronization.'
                : 'You have no appointments in this category. Connect with top Ayurvedic physicians now.'
            }
            actionLabel="Book a Doctor"
            onAction={() => navigation.navigate('DoctorList')}
          />
        }
      />

      {/* Rich Consultation Details Modal */}
      <ConsultationDetailModal
        visible={!!selectedBookingForDetails}
        booking={selectedBookingForDetails}
        onClose={() => setSelectedBookingForDetails(null)}
        onCancelBooking={(b) => handleCancelBooking(b)}
      />
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  tabBarWrapper: {
    borderBottomWidth: 1,
  },
  tabBar: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    paddingRight: 24,
    gap: 4,
  },
  tabItem: {
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabItemActive: {
    borderBottomWidth: 2,
  },
  tabText: {
    fontSize: 13,
    fontWeight: '500',
  },
  tabTextActive: {
    fontWeight: '700',
  },
  listContent: {
    padding: 16,
    paddingBottom: 40,
  },
  bookingCard: {
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  doctorInfo: {
    flex: 1,
    marginLeft: 12,
  },
  docName: {
    fontSize: 15,
    fontWeight: '700',
  },
  docSpec: {
    fontSize: 12,
    marginTop: 2,
  },
  divider: {
    height: 1,
    marginVertical: 12,
  },
  detailsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 8,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '50%',
  },
  detailText: {
    fontSize: 12,
    marginLeft: 6,
  },
  cardActions: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 14,
    gap: 10,
  },
  detailsBtn: {
    flex: 1,
  },
  cancelIconBtn: {
    width: 38,
    height: 38,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
