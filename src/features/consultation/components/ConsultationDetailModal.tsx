import React from 'react';
import {
  Modal as RNModal,
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { BookingRecord } from '../../../mocks/handlers/doctorApiHandler';
import { useTheme } from '../../../core/theme';
import { useToast } from '../../../components/feedback/ToastContext';
import { formatDate, formatTime } from '../../../core/utils/dateUtils';
import { formatCurrency } from '../../../core/utils/currencyUtils';
import { Avatar } from '../../../components/ui/Avatar';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';

export interface ConsultationDetailModalProps {
  visible: boolean;
  onClose: () => void;
  booking: BookingRecord | null;
  onCancelBooking?: (booking: BookingRecord) => void;
}

export const ConsultationDetailModal: React.FC<ConsultationDetailModalProps> = ({
  visible,
  onClose,
  booking,
  onCancelBooking,
}) => {
  const { colors, borderRadius, shadows } = useTheme();
  const { showSuccess, showInfo } = useToast();

  if (!booking) return null;

  const isPending = booking.status === 'pending_sync';
  const isCancelled = booking.status === 'cancelled';

  const handleJoinCall = () => {
    showSuccess(`Connecting to secure encrypted video room with ${booking.doctorName}...`);
  };

  const handleShare = () => {
    showInfo(`Booking #${booking.id.slice(0, 10)} copied to clipboard.`);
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
                <Text style={[styles.headerTitle, { color: colors.text }]}>
                  Consultation Details
                </Text>
                <Text style={[styles.bookingIdText, { color: colors.textMuted }]}>
                  Reference: #{booking.id.slice(0, 14)}
                </Text>
              </View>

              <TouchableOpacity
                onPress={onClose}
                style={styles.closeBtn}
                accessibilityRole="button"
                accessibilityLabel="Close details modal"
              >
                <Ionicons name="close" size={24} color={colors.text} />
              </TouchableOpacity>
            </View>

            <ScrollView
              contentContainerStyle={styles.scrollBody}
              showsVerticalScrollIndicator={false}
            >
              {/* Status Banner */}
              <View
                style={[
                  styles.statusBanner,
                  {
                    backgroundColor: isPending
                      ? '#FEF3C7'
                      : isCancelled
                      ? '#FEE2E2'
                      : '#DCFCE7',
                    borderRadius: borderRadius.md,
                  },
                ]}
              >
                <Ionicons
                  name={
                    isPending
                      ? 'time-outline'
                      : isCancelled
                      ? 'close-circle-outline'
                      : 'checkmark-circle-outline'
                  }
                  size={22}
                  color={
                    isPending ? '#D97706' : isCancelled ? '#DC2626' : '#16A34A'
                  }
                />
                <View style={styles.statusTextCol}>
                  <Text
                    style={[
                      styles.statusTitle,
                      {
                        color: isPending
                          ? '#92400E'
                          : isCancelled
                          ? '#991B1B'
                          : '#166534',
                      },
                    ]}
                  >
                    {isPending
                      ? 'Offline Booking (Pending Sync)'
                      : isCancelled
                      ? 'Consultation Cancelled'
                      : 'Appointment Confirmed'}
                  </Text>
                  <Text
                    style={[
                      styles.statusSub,
                      {
                        color: isPending
                          ? '#B45309'
                          : isCancelled
                          ? '#B91C1C'
                          : '#15803D',
                      },
                    ]}
                  >
                    {isPending
                      ? 'Saved locally and will automatically synchronize when online.'
                      : isCancelled
                      ? 'This consultation has been cancelled. Refund will be credited within 3 days.'
                      : 'Vaidya is notified and will join the video consultation room at your scheduled slot.'}
                  </Text>
                </View>
              </View>

              {/* Doctor Card */}
              <View
                style={[
                  styles.sectionBox,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.borderSubtle,
                    borderRadius: borderRadius.md,
                  },
                  shadows.subtle,
                ]}
              >
                <Text style={[styles.sectionTitle, { color: colors.text }]}>
                  Doctor Information
                </Text>
                <View style={styles.doctorRow}>
                  <Avatar uri={booking.doctorAvatar} name={booking.doctorName} size={54} />
                  <View style={styles.doctorMeta}>
                    <Text style={[styles.doctorName, { color: colors.text }]}>
                      {booking.doctorName}
                    </Text>
                    <Text style={[styles.doctorSpecialty, { color: colors.secondaryDark }]}>
                      {booking.doctorSpecialization}
                    </Text>
                    <Badge label="NABL & AYUSH Verified" variant="success" size="sm" style={styles.verifiedBadge} />
                  </View>
                </View>
              </View>

              {/* Appointment Schedule */}
              <View
                style={[
                  styles.sectionBox,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.borderSubtle,
                    borderRadius: borderRadius.md,
                  },
                  shadows.subtle,
                ]}
              >
                <Text style={[styles.sectionTitle, { color: colors.text }]}>
                  Schedule & Mode
                </Text>

                <View style={styles.scheduleGrid}>
                  <View style={styles.scheduleItem}>
                    <Ionicons name="calendar" size={18} color={colors.primary} />
                    <View style={styles.scheduleItemText}>
                      <Text style={[styles.itemLabel, { color: colors.textMuted }]}>Date</Text>
                      <Text style={[styles.itemValue, { color: colors.text }]}>
                        {formatDate(booking.date)}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.scheduleItem}>
                    <Ionicons name="time" size={18} color={colors.primary} />
                    <View style={styles.scheduleItemText}>
                      <Text style={[styles.itemLabel, { color: colors.textMuted }]}>Time Slot</Text>
                      <Text style={[styles.itemValue, { color: colors.text }]}>
                        {formatTime(booking.time)} ({booking.period})
                      </Text>
                    </View>
                  </View>

                  <View style={styles.scheduleItem}>
                    <Ionicons name="videocam" size={18} color={colors.primary} />
                    <View style={styles.scheduleItemText}>
                      <Text style={[styles.itemLabel, { color: colors.textMuted }]}>Mode</Text>
                      <Text style={[styles.itemValue, { color: colors.text }]}>
                        HD Video Call
                      </Text>
                    </View>
                  </View>

                  <View style={styles.scheduleItem}>
                    <Ionicons name="card" size={18} color={colors.primary} />
                    <View style={styles.scheduleItemText}>
                      <Text style={[styles.itemLabel, { color: colors.textMuted }]}>Fee Paid</Text>
                      <Text style={[styles.itemValue, { color: colors.primary, fontWeight: '700' }]}>
                        {formatCurrency(booking.fee)}
                      </Text>
                    </View>
                  </View>
                </View>
              </View>

              {/* Patient Details */}
              <View
                style={[
                  styles.sectionBox,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.borderSubtle,
                    borderRadius: borderRadius.md,
                  },
                  shadows.subtle,
                ]}
              >
                <Text style={[styles.sectionTitle, { color: colors.text }]}>
                  Patient Details
                </Text>
                <View style={styles.patientRow}>
                  <Text style={[styles.patientLabel, { color: colors.textMuted }]}>Patient Name:</Text>
                  <Text style={[styles.patientVal, { color: colors.text }]}>{booking.patientName}</Text>
                </View>
                {booking.patientPhone ? (
                  <View style={styles.patientRow}>
                    <Text style={[styles.patientLabel, { color: colors.textMuted }]}>Phone Number:</Text>
                    <Text style={[styles.patientVal, { color: colors.text }]}>{booking.patientPhone}</Text>
                  </View>
                ) : null}
                <View style={styles.patientRow}>
                  <Text style={[styles.patientLabel, { color: colors.textMuted }]}>Created At:</Text>
                  <Text style={[styles.patientVal, { color: colors.textSecondary }]}>
                    {formatDate(booking.createdAt)}
                  </Text>
                </View>
              </View>
            </ScrollView>

            {/* Bottom Actions */}
            <View style={[styles.footerActions, { borderTopColor: colors.borderSubtle }]}>
              {!isCancelled && (
                <Button
                  title="Join Video Room"
                  variant="primary"
                  size="md"
                  onPress={handleJoinCall}
                  leftIcon={<Ionicons name="videocam-outline" size={20} color="#FFFFFF" />}
                  style={styles.joinBtn}
                />
              )}

              <View style={styles.secondaryBtnRow}>
                <Button
                  title="Share Details"
                  variant="outline"
                  size="sm"
                  onPress={handleShare}
                  leftIcon={<Ionicons name="share-social-outline" size={16} color={colors.primary} />}
                  style={styles.shareBtn}
                />

                {!isCancelled && onCancelBooking && (
                  <Button
                    title="Cancel Booking"
                    variant="destructive"
                    size="sm"
                    onPress={() => {
                      onClose();
                      onCancelBooking(booking);
                    }}
                    leftIcon={<Ionicons name="trash-outline" size={16} color={colors.error} />}
                    style={styles.cancelModalBtn}
                  />
                )}
              </View>
            </View>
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
    maxHeight: '88%',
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
  bookingIdText: {
    fontSize: 12,
    marginTop: 2,
  },
  closeBtn: {
    padding: 4,
  },
  scrollBody: {
    padding: 16,
    paddingBottom: 24,
    gap: 14,
  },
  statusBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 12,
    gap: 10,
  },
  statusTextCol: {
    flex: 1,
  },
  statusTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
  statusSub: {
    fontSize: 11,
    marginTop: 2,
    lineHeight: 16,
  },
  sectionBox: {
    padding: 14,
    borderWidth: 1,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 10,
  },
  doctorRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  doctorMeta: {
    marginLeft: 12,
    flex: 1,
  },
  doctorName: {
    fontSize: 16,
    fontWeight: '700',
  },
  doctorSpecialty: {
    fontSize: 13,
    marginTop: 2,
  },
  verifiedBadge: {
    marginTop: 6,
    alignSelf: 'flex-start',
  },
  scheduleGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 12,
  },
  scheduleItem: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '50%',
    gap: 8,
  },
  scheduleItemText: {
    flex: 1,
  },
  itemLabel: {
    fontSize: 11,
  },
  itemValue: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 1,
  },
  patientRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  patientLabel: {
    fontSize: 13,
  },
  patientVal: {
    fontSize: 13,
    fontWeight: '600',
  },
  footerActions: {
    padding: 16,
    borderTopWidth: 1,
    gap: 10,
  },
  joinBtn: {
    width: '100%',
  },
  secondaryBtnRow: {
    flexDirection: 'row',
    gap: 10,
  },
  shareBtn: {
    flex: 1,
  },
  cancelModalBtn: {
    flex: 1,
  },
});
