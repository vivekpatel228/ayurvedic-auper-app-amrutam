import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { RootState } from '../../../app/store/rootReducer';
import {
  setSelectedDoctor,
  setSlotsStart,
  setSlotsSuccess,
} from '../store/consultationSlice';
import { DoctorApiHandler } from '../../../mocks/handlers/doctorApiHandler';
import { Doctor, TimeSlot } from '../../../mocks/generators/doctorGenerator';
import { useTheme } from '../../../core/theme';
import { useTranslation } from '../../../core/i18n/i18n';
import { formatCurrency } from '../../../core/utils/currencyUtils';
import { ScreenContainer } from '../../../components/layout/ScreenContainer';
import { Header } from '../../../components/layout/Header';
import { Avatar } from '../../../components/ui/Avatar';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { SlotPicker } from '../components/SlotPicker';
import { LoadingIndicator } from '../../../components/feedback/LoadingIndicator';
import { ErrorState } from '../../../components/feedback/ErrorState';
import { useToast } from '../../../components/feedback/ToastContext';

export interface DoctorDetailScreenProps {
  route: { params: { doctorId: string; autoOpenSlots?: boolean } };
  navigation: any;
}

export const DoctorDetailScreen: React.FC<DoctorDetailScreenProps> = ({ route, navigation }) => {
  const { doctorId } = route.params;
  const dispatch = useDispatch();
  const { colors, spacing, borderRadius, shadows } = useTheme();
  const { t } = useTranslation();
  const { showWarning } = useToast();

  const selectedDoctor = useSelector((state: RootState) => state.consultation.selectedDoctor);
  const { slots, slotsLoading } = useSelector((state: RootState) => state.consultation);

  const [doctor, setDoctor] = useState<Doctor | null>(selectedDoctor);
  const [isLoadingDoctor, setIsLoadingDoctor] = useState(!selectedDoctor);
  const [doctorError, setDoctorError] = useState<string | null>(null);

  const todayStr = new Date().toISOString().split('T')[0];
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);

  // Load doctor if not in redux store (e.g. from deep link)
  useEffect(() => {
    async function loadDoctor() {
      if (selectedDoctor && selectedDoctor.id === doctorId) {
        setDoctor(selectedDoctor);
        setIsLoadingDoctor(false);
        return;
      }

      setIsLoadingDoctor(true);
      try {
        const doc = await DoctorApiHandler.getDoctorById(doctorId);
        setDoctor(doc);
        dispatch(setSelectedDoctor(doc));
      } catch (err) {
        setDoctorError((err as Error).message);
      } finally {
        setIsLoadingDoctor(false);
      }
    }

    loadDoctor();
  }, [doctorId, selectedDoctor, dispatch]);

  // Fetch slots for selected date
  useEffect(() => {
    async function loadSlots() {
      if (!doctorId) return;
      dispatch(setSlotsStart());
      try {
        const result = await DoctorApiHandler.getDoctorSlots(doctorId, selectedDate);
        dispatch(setSlotsSuccess(result));
      } catch {
        dispatch(setSlotsSuccess([]));
      }
    }

    loadSlots();
  }, [doctorId, selectedDate, dispatch]);

  const handleProceedToBooking = () => {
    if (!doctor) return;
    if (!selectedSlot) {
      showWarning('Please select an available time slot to continue.');
      return;
    }

    navigation.navigate('BookingConfirmation', {
      doctor,
      slot: selectedSlot,
    });
  };

  if (isLoadingDoctor) {
    return (
      <ScreenContainer>
        <Header title="Doctor Profile" showBack onBack={() => navigation.goBack()} />
        <LoadingIndicator label="Loading physician details..." />
      </ScreenContainer>
    );
  }

  if (doctorError || !doctor) {
    return (
      <ScreenContainer>
        <Header title="Doctor Profile" showBack onBack={() => navigation.goBack()} />
        <ErrorState
          title="Doctor Profile Unavailable"
          message={doctorError || 'Physician details could not be found.'}
          onRetry={() => navigation.goBack()}
          retryTitle="Back to Doctor List"
        />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer testID="doctor-detail-screen">
      <Header
        title={doctor.name}
        subtitle={doctor.specialization}
        showBack
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Doctor Hero Card */}
        <View
          style={[
            styles.heroCard,
            {
              backgroundColor: colors.card,
              borderRadius: borderRadius.md,
              borderColor: colors.borderSubtle,
            },
            shadows.card,
          ]}
        >
          <View style={styles.heroTop}>
            <Avatar uri={doctor.avatar} name={doctor.name} size={76} />
            <View style={styles.heroInfo}>
              <View style={styles.nameRow}>
                <Text style={[styles.name, { color: colors.text }]}>{doctor.name}</Text>
                {doctor.verified && (
                  <Ionicons
                    name="checkmark-circle"
                    size={18}
                    color={colors.primary}
                    style={styles.verifiedIcon}
                  />
                )}
              </View>

              <Text style={[styles.qualifications, { color: colors.secondaryDark }]}>
                {doctor.qualifications}
              </Text>
              <Text style={[styles.specialization, { color: colors.textSecondary }]}>
                {doctor.specialization}
              </Text>

              <View style={styles.badgeRow}>
                <View style={styles.ratingBadge}>
                  <Ionicons name="star" size={14} color={colors.starRating} />
                  <Text style={[styles.ratingText, { color: colors.text }]}>
                    {doctor.rating}
                  </Text>
                  <Text style={[styles.reviews, { color: colors.textMuted }]}>
                    ({doctor.reviewCount} reviews)
                  </Text>
                </View>

                <Badge
                  label={`${doctor.experience} Yrs Exp.`}
                  variant="primary"
                  size="sm"
                />
              </View>
            </View>
          </View>

          {/* Quick Metrics */}
          <View style={[styles.metricsGrid, { borderTopColor: colors.borderSubtle }]}>
            <View style={styles.metricItem}>
              <Ionicons name="language-outline" size={18} color={colors.primary} />
              <Text style={[styles.metricLabel, { color: colors.textMuted }]}>Languages</Text>
              <Text style={[styles.metricValue, { color: colors.text }]} numberOfLines={1}>
                {doctor.languages.join(', ')}
              </Text>
            </View>

            <View style={styles.metricDivider} />

            <View style={styles.metricItem}>
              <Ionicons name="location-outline" size={18} color={colors.secondary} />
              <Text style={[styles.metricLabel, { color: colors.textMuted }]}>Location</Text>
              <Text style={[styles.metricValue, { color: colors.text }]} numberOfLines={1}>
                {doctor.location}
              </Text>
            </View>
          </View>
        </View>

        {/* About / Clinical Bio */}
        <View
          style={[
            styles.sectionCard,
            {
              backgroundColor: colors.card,
              borderRadius: borderRadius.md,
              borderColor: colors.borderSubtle,
            },
          ]}
        >
          <Text style={[styles.sectionHeading, { color: colors.text }]}>
            About the Physician
          </Text>
          <Text style={[styles.bioText, { color: colors.textSecondary }]}>
            {doctor.bio}
          </Text>

          <View style={styles.clinicAddressRow}>
            <Ionicons name="business-outline" size={18} color={colors.primary} style={styles.clinicIcon} />
            <Text style={[styles.clinicText, { color: colors.textSecondary }]}>
              {doctor.clinicAddress}
            </Text>
          </View>
        </View>

        {/* Slot Picker Component */}
        <View
          style={[
            styles.slotPickerSection,
            {
              backgroundColor: colors.card,
              borderRadius: borderRadius.md,
              borderColor: colors.borderSubtle,
              padding: spacing.md,
            },
          ]}
        >
          <SlotPicker
            selectedDate={selectedDate}
            onSelectDate={(date) => {
              setSelectedDate(date);
              setSelectedSlot(null);
            }}
            slots={slots}
            selectedSlot={selectedSlot}
            onSelectSlot={(slot) => setSelectedSlot(slot)}
            isLoading={slotsLoading}
          />
        </View>
      </ScrollView>

      {/* Sticky Bottom Action Bar */}
      <View
        style={[
          styles.bottomBar,
          {
            backgroundColor: colors.surfaceElevated,
            borderTopColor: colors.borderSubtle,
            padding: spacing.md,
          },
          shadows.floating,
        ]}
      >
        <View style={styles.bottomFeeCol}>
          <Text style={[styles.bottomFeeLabel, { color: colors.textMuted }]}>
            {t('consult_fee')}
          </Text>
          <Text style={[styles.bottomFeeAmount, { color: colors.primary }]}>
            {formatCurrency(doctor.consultationFee)}
          </Text>
        </View>

        <Button
          title={selectedSlot ? t('consult_confirmBooking') : t('consult_selectTime')}
          onPress={handleProceedToBooking}
          variant="primary"
          size="lg"
          rightIcon={<Ionicons name="arrow-forward" size={18} color="#FFFFFF" />}
          style={styles.bookActionBtn}
          testID="proceed-booking-btn"
        />
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    padding: 16,
    paddingBottom: 100,
  },
  heroCard: {
    padding: 16,
    borderWidth: 1,
    marginBottom: 16,
  },
  heroTop: {
    flexDirection: 'row',
  },
  heroInfo: {
    flex: 1,
    marginLeft: 14,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  name: {
    fontSize: 18,
    fontWeight: '700',
    flex: 1,
  },
  verifiedIcon: {
    marginLeft: 6,
  },
  qualifications: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  specialization: {
    fontSize: 13,
    marginTop: 2,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 10,
  },
  ratingText: {
    fontSize: 13,
    fontWeight: '700',
    marginLeft: 3,
  },
  reviews: {
    fontSize: 11,
    marginLeft: 3,
  },
  metricsGrid: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    marginTop: 16,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  metricItem: {
    alignItems: 'center',
    flex: 1,
    paddingHorizontal: 8,
  },
  metricDivider: {
    width: 1,
    height: 32,
    backgroundColor: '#EBE5DC',
  },
  metricLabel: {
    fontSize: 11,
    marginTop: 4,
  },
  metricValue: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  sectionCard: {
    padding: 16,
    borderWidth: 1,
    marginBottom: 16,
  },
  sectionHeading: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 8,
  },
  bioText: {
    fontSize: 14,
    lineHeight: 22,
  },
  clinicAddressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#EBE5DC',
  },
  clinicIcon: {
    marginRight: 8,
  },
  clinicText: {
    fontSize: 13,
    flex: 1,
  },
  slotPickerSection: {
    borderWidth: 1,
    marginBottom: 16,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
  },
  bottomFeeCol: {
    marginRight: 16,
  },
  bottomFeeLabel: {
    fontSize: 11,
  },
  bottomFeeAmount: {
    fontSize: 20,
    fontWeight: '700',
  },
  bookActionBtn: {
    flex: 1,
  },
});
