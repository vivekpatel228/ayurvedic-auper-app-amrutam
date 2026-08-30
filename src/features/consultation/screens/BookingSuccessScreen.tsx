import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BookingRecord } from '../../../mocks/handlers/doctorApiHandler';
import { useTheme } from '../../../core/theme';
import { useTranslation } from '../../../core/i18n/i18n';
import { formatDate, formatTime } from '../../../core/utils/dateUtils';
import { formatCurrency } from '../../../core/utils/currencyUtils';
import { ScreenContainer } from '../../../components/layout/ScreenContainer';
import { Button } from '../../../components/ui/Button';
import { Badge } from '../../../components/ui/Badge';
import { Avatar } from '../../../components/ui/Avatar';

export interface BookingSuccessScreenProps {
  route: { params: { booking: BookingRecord; isOffline?: boolean } };
  navigation: any;
}

export const BookingSuccessScreen: React.FC<BookingSuccessScreenProps> = ({
  route,
  navigation,
}) => {
  const { booking, isOffline } = route.params;
  const { colors, borderRadius, shadows } = useTheme();
  const { t } = useTranslation();

  const handleViewConsultations = () => {
    navigation.reset({
      index: 1,
      routes: [{ name: 'DoctorList' }, { name: 'UpcomingConsultations' }],
    });
  };

  const handleBackToHome = () => {
    navigation.reset({
      index: 0,
      routes: [{ name: 'DoctorList' }],
    });
    navigation.navigate('HomeTab');
  };

  return (
    <ScreenContainer showOfflineBanner={false} testID="booking-success-screen">
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Success / Queued Animation Icon */}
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
            name={isOffline ? 'cloud-upload' : 'checkmark-circle'}
            size={56}
            color={isOffline ? '#D97706' : colors.success}
          />
        </View>

        <Text style={[styles.title, { color: colors.text }]}>
          {isOffline ? t('consult_bookingOfflineQueued') : t('consult_bookingSuccess')}
        </Text>

        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          {isOffline ? t('consult_bookingOfflineDesc') : t('consult_bookingSuccessDesc')}
        </Text>

        {/* Status Badge */}
        <View style={styles.badgeRow}>
          <Badge
            label={isOffline ? 'Pending Synchronization' : 'Server Confirmed'}
            variant={isOffline ? 'pending' : 'success'}
            size="md"
          />
        </View>

        {/* Appointment Card */}
        <View
          style={[
            styles.ticketCard,
            {
              backgroundColor: colors.card,
              borderRadius: borderRadius.lg,
              borderColor: colors.borderSubtle,
            },
            shadows.card,
          ]}
        >
          <View style={styles.ticketHeader}>
            <Avatar uri={booking.doctorAvatar} name={booking.doctorName} size={50} />
            <View style={styles.ticketDocInfo}>
              <Text style={[styles.docName, { color: colors.text }]}>{booking.doctorName}</Text>
              <Text style={[styles.docSpec, { color: colors.secondaryDark }]}>
                {booking.doctorSpecialization}
              </Text>
            </View>
          </View>

          <View style={[styles.divider, { backgroundColor: colors.borderSubtle }]} />

          <View style={styles.detailRow}>
            <Text style={[styles.detailLabel, { color: colors.textMuted }]}>Booking ID</Text>
            <Text style={[styles.detailValue, { color: colors.text }]}>{booking.id}</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={[styles.detailLabel, { color: colors.textMuted }]}>Date & Time</Text>
            <Text style={[styles.detailValue, { color: colors.text }]}>
              {formatDate(booking.date)} at {formatTime(booking.time)}
            </Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={[styles.detailLabel, { color: colors.textMuted }]}>Patient</Text>
            <Text style={[styles.detailValue, { color: colors.text }]}>{booking.patientName}</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={[styles.detailLabel, { color: colors.textMuted }]}>Consultation Fee</Text>
            <Text style={[styles.detailValue, { color: colors.primary, fontWeight: '700' }]}>
              {formatCurrency(booking.fee)}
            </Text>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionsContainer}>
          <Button
            title="View My Consultations"
            onPress={handleViewConsultations}
            variant="primary"
            size="lg"
            style={styles.actionBtn}
            testID="view-consultations-btn"
          />

          <Button
            title="Back to Home"
            onPress={handleBackToHome}
            variant="outline"
            size="md"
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
    width: 90,
    height: 90,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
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
  ticketCard: {
    width: '100%',
    padding: 18,
    borderWidth: 1,
    marginBottom: 24,
  },
  ticketHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ticketDocInfo: {
    flex: 1,
    marginLeft: 12,
  },
  docName: {
    fontSize: 16,
    fontWeight: '700',
  },
  docSpec: {
    fontSize: 12,
    marginTop: 2,
  },
  divider: {
    height: 1,
    marginVertical: 14,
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
  actionsContainer: {
    width: '100%',
  },
  actionBtn: {
    width: '100%',
    marginBottom: 10,
  },
});
