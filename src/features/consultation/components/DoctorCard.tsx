import React, { memo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Doctor } from '../../../mocks/generators/doctorGenerator';
import { useTheme } from '../../../core/theme';
import { Avatar } from '../../../components/ui/Avatar';
import { Badge } from '../../../components/ui/Badge';
import { formatCurrency } from '../../../core/utils/currencyUtils';

export interface DoctorCardProps {
  doctor: Doctor;
  onPress: (doctor: Doctor) => void;
  onBookPress?: (doctor: Doctor) => void;
}

export const DoctorCard: React.FC<DoctorCardProps> = memo(({ doctor, onPress, onBookPress }) => {
  const { colors, spacing, borderRadius, shadows } = useTheme();

  return (
    <TouchableOpacity
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderRadius: borderRadius.md,
          borderColor: colors.borderSubtle,
        },
        shadows.subtle,
      ]}
      onPress={() => onPress(doctor)}
      activeOpacity={0.88}
      accessibilityRole="button"
      accessibilityLabel={`Doctor ${doctor.name}, ${doctor.specialization}, ${doctor.experience} years experience, Fee ${formatCurrency(doctor.consultationFee)}`}
      testID={`doctor-card-${doctor.id}`}
    >
      <View style={styles.topRow}>
        <Avatar uri={doctor.avatar} name={doctor.name} size={60} />
        <View style={styles.infoCol}>
          <View style={styles.nameRow}>
            <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>
              {doctor.name}
            </Text>
            {doctor.verified && (
              <Ionicons
                name="checkmark-circle"
                size={16}
                color={colors.primary}
                style={styles.verifiedIcon}
              />
            )}
          </View>

          <Text style={[styles.specialization, { color: colors.secondaryDark }]} numberOfLines={1}>
            {doctor.specialization}
          </Text>

          <View style={styles.metaRow}>
            <View style={styles.ratingBadge}>
              <Ionicons name="star" size={13} color={colors.starRating} />
              <Text style={[styles.ratingText, { color: colors.text }]}>{doctor.rating}</Text>
              <Text style={[styles.reviewCount, { color: colors.textMuted }]}>
                ({doctor.reviewCount})
              </Text>
            </View>

            <View style={styles.dot} />
            <Text style={[styles.expText, { color: colors.textSecondary }]}>
              {doctor.experience} yrs exp
            </Text>
          </View>
        </View>
      </View>

      <View style={[styles.middleRow, { paddingVertical: spacing.xs }]}>
        <View style={styles.langRow}>
          <Ionicons name="chatbubbles-outline" size={14} color={colors.textMuted} style={styles.langIcon} />
          <Text style={[styles.langText, { color: colors.textMuted }]} numberOfLines={1}>
            {doctor.languages.join(', ')}
          </Text>
        </View>
        <Badge
          label={doctor.availability}
          variant={doctor.availability === 'Available Today' ? 'success' : 'neutral'}
          size="sm"
        />
      </View>

      <View style={[styles.footer, { borderTopColor: colors.borderSubtle }]}>
        <View>
          <Text style={[styles.feeLabel, { color: colors.textMuted }]}>Consultation Fee</Text>
          <Text style={[styles.feeAmount, { color: colors.primary }]}>
            {formatCurrency(doctor.consultationFee)}
          </Text>
        </View>

        <TouchableOpacity
          style={[styles.bookBtn, { backgroundColor: colors.primary, borderRadius: borderRadius.sm }]}
          onPress={() => (onBookPress ? onBookPress(doctor) : onPress(doctor))}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel={`Book appointment with ${doctor.name}`}
        >
          <Text style={styles.bookBtnText}>Book Now</Text>
          <Ionicons name="chevron-forward" size={14} color="#FFFFFF" style={styles.bookBtnIcon} />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
});

DoctorCard.displayName = 'DoctorCard';

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 14,
    borderWidth: 1,
  },
  topRow: {
    flexDirection: 'row',
  },
  infoCol: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'center',
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  name: {
    fontSize: 16,
    fontWeight: '700',
    flex: 1,
  },
  verifiedIcon: {
    marginLeft: 4,
  },
  specialization: {
    fontSize: 13,
    fontWeight: '500',
    marginTop: 2,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 3,
  },
  reviewCount: {
    fontSize: 11,
    marginLeft: 2,
  },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: '#9CA3AF',
    marginHorizontal: 6,
  },
  expText: {
    fontSize: 12,
  },
  middleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  langRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 8,
  },
  langIcon: {
    marginRight: 4,
  },
  langText: {
    fontSize: 12,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
  },
  feeLabel: {
    fontSize: 11,
  },
  feeAmount: {
    fontSize: 16,
    fontWeight: '700',
  },
  bookBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  bookBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  bookBtnIcon: {
    marginLeft: 4,
  },
});
