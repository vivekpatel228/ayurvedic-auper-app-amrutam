import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { RootState } from '../../../app/store/rootReducer';
import { addBooking, setBookingSubmitting } from '../store/consultationSlice';
import { enqueueOperation } from '../../../core/sync/syncSlice';
import { Doctor, TimeSlot } from '../../../mocks/generators/doctorGenerator';
import { DoctorApiHandler, BookingRecord } from '../../../mocks/handlers/doctorApiHandler';
import { useTheme } from '../../../core/theme';
import { useTranslation } from '../../../core/i18n/i18n';
import { useNetworkStatus } from '../../../core/network/useNetworkStatus';
import { useToast } from '../../../components/feedback/ToastContext';
import { generateIdempotencyKey } from '../../../core/utils/idGenerator';
import { formatCurrency } from '../../../core/utils/currencyUtils';
import { formatDate, formatTime } from '../../../core/utils/dateUtils';
import { ScreenContainer } from '../../../components/layout/ScreenContainer';
import { Header } from '../../../components/layout/Header';
import { Avatar } from '../../../components/ui/Avatar';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';

export interface BookingConfirmationScreenProps {
  route: { params: { doctor: Doctor; slot: TimeSlot } };
  navigation: any;
}

export const BookingConfirmationScreen: React.FC<BookingConfirmationScreenProps> = ({
  route,
  navigation,
}) => {
  const { doctor, slot } = route.params;
  const dispatch = useDispatch();
  const { colors, spacing, borderRadius } = useTheme();
  const { t } = useTranslation();
  const { isOnline } = useNetworkStatus();
  const { showError, showInfo } = useToast();

  const user = useSelector((state: RootState) => state.auth.user);
  const isSubmitting = useSelector(
    (state: RootState) => state.consultation.isSubmittingBooking
  );

  const [patientName, setPatientName] = useState(user?.name || '');
  const [patientPhone, setPatientPhone] = useState(user?.phone || '');
  const [symptoms, setSymptoms] = useState('');
  const [nameError, setNameError] = useState('');
  const [phoneError, setPhoneError] = useState('');

  // Fixed stable idempotency key for this booking session
  const idempotencyKey = useMemo(
    () => generateIdempotencyKey('booking', `${doctor.id}_${slot.date}_${slot.time}`),
    [doctor.id, slot.date, slot.time]
  );

  const validate = (): boolean => {
    let isValid = true;
    if (!patientName.trim()) {
      setNameError('Patient name is required');
      isValid = false;
    } else {
      setNameError('');
    }

    if (!patientPhone.trim()) {
      setPhoneError('Phone number is required');
      isValid = false;
    } else {
      setPhoneError('');
    }

    return isValid;
  };

  const handleConfirmBooking = async () => {
    if (isSubmitting) return; // Prevent double-tap
    if (!validate()) return;

    dispatch(setBookingSubmitting(true));

    const localBookingId = `bk_local_${Date.now()}`;

    // 1. Offline Booking Flow
    if (!isOnline) {
      const offlineBooking: BookingRecord = {
        id: localBookingId,
        idempotencyKey,
        doctorId: doctor.id,
        doctorName: doctor.name,
        doctorSpecialization: doctor.specialization,
        doctorAvatar: doctor.avatar,
        date: slot.date,
        time: slot.time,
        period: slot.period,
        fee: doctor.consultationFee,
        status: 'pending_sync',
        patientName,
        patientPhone,
        createdAt: new Date().toISOString(),
      };

      // Add to local state
      dispatch(addBooking(offlineBooking));

      // Enqueue sync operation
      dispatch(
        enqueueOperation({
          type: 'BOOK_CONSULTATION',
          idempotencyKey,
          payload: {
            idempotencyKey,
            doctorId: doctor.id,
            date: slot.date,
            time: slot.time,
            period: slot.period,
            patientName,
            patientPhone,
            symptoms,
            localBookingId,
          },
          maxRetries: 3,
        })
      );

      showInfo(t('consult_bookingOfflineDesc'));

      navigation.replace('BookingSuccess', {
        booking: offlineBooking,
        isOffline: true,
      });
      return;
    }

    // 2. Online Booking Flow
    try {
      const confirmedBooking = await DoctorApiHandler.bookConsultation({
        idempotencyKey,
        doctorId: doctor.id,
        date: slot.date,
        time: slot.time,
        period: slot.period,
        patientName,
        patientPhone,
        symptoms,
      });

      dispatch(addBooking(confirmedBooking));

      navigation.replace('BookingSuccess', {
        booking: confirmedBooking,
        isOffline: false,
      });
    } catch (err) {
      dispatch(setBookingSubmitting(false));
      showError((err as Error).message);
    }
  };

  return (
    <ScreenContainer testID="booking-confirmation-screen">
      <Header
        title={t('consult_bookingSummary')}
        showBack
        onBack={() => navigation.goBack()}
      />

      <KeyboardAvoidingView
        style={styles.flex1}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Appointment Slot Card */}
          <View
            style={[
              styles.summaryCard,
              {
                backgroundColor: colors.card,
                borderRadius: borderRadius.md,
                borderColor: colors.borderSubtle,
              },
            ]}
          >
            <View style={styles.doctorHeader}>
              <Avatar uri={doctor.avatar} name={doctor.name} size={54} />
              <View style={styles.docInfo}>
                <Text style={[styles.docName, { color: colors.text }]}>{doctor.name}</Text>
                <Text style={[styles.docSpec, { color: colors.secondaryDark }]}>
                  {doctor.specialization}
                </Text>
                <Text style={[styles.docAddress, { color: colors.textMuted }]}>
                  {doctor.clinicAddress}
                </Text>
              </View>
            </View>

            <View style={[styles.divider, { backgroundColor: colors.borderSubtle }]} />

            <View style={styles.scheduleRow}>
              <View style={styles.scheduleItem}>
                <Ionicons name="calendar-outline" size={18} color={colors.primary} />
                <View style={styles.scheduleTextCol}>
                  <Text style={[styles.scheduleLabel, { color: colors.textMuted }]}>Date</Text>
                  <Text style={[styles.scheduleValue, { color: colors.text }]}>
                    {formatDate(slot.date)}
                  </Text>
                </View>
              </View>

              <View style={styles.scheduleItem}>
                <Ionicons name="time-outline" size={18} color={colors.primary} />
                <View style={styles.scheduleTextCol}>
                  <Text style={[styles.scheduleLabel, { color: colors.textMuted }]}>Time Slot</Text>
                  <Text style={[styles.scheduleValue, { color: colors.text }]}>
                    {formatTime(slot.time)} ({slot.period})
                  </Text>
                </View>
              </View>
            </View>
          </View>

          {/* Patient Details Form */}
          <View
            style={[
              styles.formCard,
              {
                backgroundColor: colors.card,
                borderRadius: borderRadius.md,
                borderColor: colors.borderSubtle,
                padding: spacing.md,
              },
            ]}
          >
            <Text style={[styles.formTitle, { color: colors.text }]}>Patient Information</Text>

            <Input
              label="Full Name"
              placeholder="Enter patient full name"
              value={patientName}
              onChangeText={setPatientName}
              error={nameError}
              leftIcon={<Ionicons name="person-outline" size={18} color={colors.textMuted} />}
            />

            <Input
              label="Contact Phone Number"
              placeholder="+91 98765 43210"
              value={patientPhone}
              onChangeText={setPatientPhone}
              keyboardType="phone-pad"
              error={phoneError}
              leftIcon={<Ionicons name="call-outline" size={18} color={colors.textMuted} />}
            />

            <Input
              label="Symptoms / Reason for Consultation (Optional)"
              placeholder="e.g., Joint pain, digestion issues, stress..."
              value={symptoms}
              onChangeText={setSymptoms}
              multiline
              numberOfLines={3}
              inputStyle={styles.textArea}
              leftIcon={<Ionicons name="medical-outline" size={18} color={colors.textMuted} />}
            />
          </View>

          {/* Bill Breakdown */}
          <View
            style={[
              styles.billCard,
              {
                backgroundColor: colors.card,
                borderRadius: borderRadius.md,
                borderColor: colors.borderSubtle,
                padding: spacing.md,
              },
            ]}
          >
            <Text style={[styles.billTitle, { color: colors.text }]}>Payment Breakdown</Text>
            <View style={styles.billRow}>
              <Text style={[styles.billLabel, { color: colors.textSecondary }]}>
                Consultation Fee
              </Text>
              <Text style={[styles.billVal, { color: colors.text }]}>
                {formatCurrency(doctor.consultationFee)}
              </Text>
            </View>
            <View style={styles.billRow}>
              <Text style={[styles.billLabel, { color: colors.textSecondary }]}>
                Digital Consultation Care Fee
              </Text>
              <Text style={[styles.billVal, { color: colors.success }]}>FREE</Text>
            </View>
            <View style={[styles.divider, { backgroundColor: colors.borderSubtle }]} />
            <View style={styles.billRow}>
              <Text style={[styles.totalLabel, { color: colors.text }]}>Total Amount</Text>
              <Text style={[styles.totalVal, { color: colors.primary }]}>
                {formatCurrency(doctor.consultationFee)}
              </Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Footer CTA */}
      <View
        style={[
          styles.bottomBar,
          {
            backgroundColor: colors.surfaceElevated,
            borderTopColor: colors.borderSubtle,
            padding: spacing.md,
          },
        ]}
      >
        <Button
          title={isSubmitting ? 'Confirming Appointment...' : 'Confirm & Book Appointment'}
          onPress={handleConfirmBooking}
          loading={isSubmitting}
          disabled={isSubmitting}
          size="lg"
          rightIcon={
            !isSubmitting ? (
              <Ionicons name="checkmark-circle" size={20} color="#FFFFFF" />
            ) : undefined
          }
          style={styles.fullWidth}
          testID="confirm-booking-button"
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
  summaryCard: {
    padding: 16,
    borderWidth: 1,
    marginBottom: 16,
  },
  doctorHeader: {
    flexDirection: 'row',
  },
  docInfo: {
    flex: 1,
    marginLeft: 12,
  },
  docName: {
    fontSize: 16,
    fontWeight: '700',
  },
  docSpec: {
    fontSize: 13,
    fontWeight: '500',
    marginTop: 2,
  },
  docAddress: {
    fontSize: 11,
    marginTop: 4,
  },
  divider: {
    height: 1,
    marginVertical: 12,
  },
  scheduleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  scheduleItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  scheduleTextCol: {
    marginLeft: 8,
  },
  scheduleLabel: {
    fontSize: 11,
  },
  scheduleValue: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 1,
  },
  formCard: {
    borderWidth: 1,
    marginBottom: 16,
  },
  formTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 12,
  },
  textArea: {
    minHeight: 60,
    textAlignVertical: 'top',
  },
  billCard: {
    borderWidth: 1,
    marginBottom: 16,
  },
  billTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 12,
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
  totalLabel: {
    fontSize: 15,
    fontWeight: '700',
  },
  totalVal: {
    fontSize: 18,
    fontWeight: '700',
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderTopWidth: 1,
  },
  fullWidth: {
    width: '100%',
  },
});
