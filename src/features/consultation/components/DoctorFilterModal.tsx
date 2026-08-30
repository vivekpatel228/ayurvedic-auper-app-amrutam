import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { BottomSheet } from '../../../components/ui/BottomSheet';
import { Button } from '../../../components/ui/Button';
import { useTheme } from '../../../core/theme';
import { DoctorFilterParams } from '../../../mocks/handlers/doctorApiHandler';
import { AYURVEDIC_SPECIALIZATIONS, LANGUAGES_LIST } from '../../../mocks/datasets/ayurvedicData';

export interface DoctorFilterModalProps {
  visible: boolean;
  onClose: () => void;
  filters: DoctorFilterParams;
  onApply: (filters: Partial<DoctorFilterParams>) => void;
  onReset: () => void;
}

export const DoctorFilterModal: React.FC<DoctorFilterModalProps> = ({
  visible,
  onClose,
  filters,
  onApply,
  onReset,
}) => {
  const { colors, borderRadius, spacing } = useTheme();

  const [tempSpecialization, setTempSpecialization] = useState<string | undefined>(
    filters.specialization
  );
  const [tempMinExp, setTempMinExp] = useState<number | undefined>(filters.minExperience);
  const [tempMinRating, setTempMinRating] = useState<number | undefined>(filters.minRating);
  const [tempMaxFee, setTempMaxFee] = useState<number | undefined>(filters.maxFee);
  const [tempGender, setTempGender] = useState<'Male' | 'Female' | undefined>(filters.gender);
  const [tempLanguage, setTempLanguage] = useState<string | undefined>(filters.language);
  const [tempAvailability, setTempAvailability] = useState<string | undefined>(
    filters.availability
  );

  const handleApply = () => {
    onApply({
      specialization: tempSpecialization,
      minExperience: tempMinExp,
      minRating: tempMinRating,
      maxFee: tempMaxFee,
      gender: tempGender,
      language: tempLanguage,
      availability: tempAvailability,
    });
    onClose();
  };

  const handleReset = () => {
    setTempSpecialization(undefined);
    setTempMinExp(undefined);
    setTempMinRating(undefined);
    setTempMaxFee(undefined);
    setTempGender(undefined);
    setTempLanguage(undefined);
    setTempAvailability(undefined);
    onReset();
    onClose();
  };

  const experienceOptions = [
    { label: 'Any Experience', value: undefined },
    { label: '5+ Years', value: 5 },
    { label: '10+ Years', value: 10 },
    { label: '15+ Years', value: 15 },
    { label: '20+ Years', value: 20 },
  ];

  const ratingOptions = [
    { label: 'Any Rating', value: undefined },
    { label: '4.5+ Stars', value: 4.5 },
    { label: '4.8+ Stars', value: 4.8 },
  ];

  const feeOptions = [
    { label: 'Any Fee', value: undefined },
    { label: 'Under ₹500', value: 500 },
    { label: 'Under ₹1000', value: 1000 },
    { label: 'Under ₹1500', value: 1500 },
  ];

  const availabilityOptions = [
    { label: 'All Doctors', value: undefined },
    { label: 'Available Today', value: 'Available Today' },
    { label: 'Available Tomorrow', value: 'Available Tomorrow' },
  ];

  return (
    <BottomSheet visible={visible} onClose={onClose} title="Filter Doctors">
      <ScrollView showsVerticalScrollIndicator={false} style={styles.scrollArea}>
        {/* Availability */}
        <Text style={[styles.filterTitle, { color: colors.text }]}>Availability</Text>
        <View style={styles.chipRow}>
          {availabilityOptions.map((opt) => (
            <TouchableOpacity
              key={opt.label}
              style={[
                styles.chip,
                {
                  backgroundColor:
                    tempAvailability === opt.value ? colors.primary : colors.surfaceMuted,
                  borderColor:
                    tempAvailability === opt.value ? colors.primary : colors.border,
                  borderRadius: borderRadius.full,
                },
              ]}
              onPress={() => setTempAvailability(opt.value)}
              accessibilityRole="checkbox"
            >
              <Text
                style={[
                  styles.chipText,
                  {
                    color:
                      tempAvailability === opt.value ? colors.textInverse : colors.textSecondary,
                  },
                ]}
              >
                {opt.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Specialization */}
        <Text style={[styles.filterTitle, { color: colors.text, marginTop: spacing.md }]}>
          Ayurvedic Specialization
        </Text>
        <View style={styles.chipRow}>
          <TouchableOpacity
            style={[
              styles.chip,
              {
                backgroundColor: !tempSpecialization ? colors.primary : colors.surfaceMuted,
                borderColor: !tempSpecialization ? colors.primary : colors.border,
                borderRadius: borderRadius.full,
              },
            ]}
            onPress={() => setTempSpecialization(undefined)}
          >
            <Text
              style={[
                styles.chipText,
                { color: !tempSpecialization ? colors.textInverse : colors.textSecondary },
              ]}
            >
              All Specialities
            </Text>
          </TouchableOpacity>
          {AYURVEDIC_SPECIALIZATIONS.map((spec) => (
            <TouchableOpacity
              key={spec}
              style={[
                styles.chip,
                {
                  backgroundColor:
                    tempSpecialization === spec ? colors.primary : colors.surfaceMuted,
                  borderColor: tempSpecialization === spec ? colors.primary : colors.border,
                  borderRadius: borderRadius.full,
                },
              ]}
              onPress={() => setTempSpecialization(spec)}
            >
              <Text
                style={[
                  styles.chipText,
                  {
                    color: tempSpecialization === spec ? colors.textInverse : colors.textSecondary,
                  },
                ]}
              >
                {spec}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Experience */}
        <Text style={[styles.filterTitle, { color: colors.text, marginTop: spacing.md }]}>
          Minimum Experience
        </Text>
        <View style={styles.chipRow}>
          {experienceOptions.map((opt) => (
            <TouchableOpacity
              key={opt.label}
              style={[
                styles.chip,
                {
                  backgroundColor: tempMinExp === opt.value ? colors.primary : colors.surfaceMuted,
                  borderColor: tempMinExp === opt.value ? colors.primary : colors.border,
                  borderRadius: borderRadius.full,
                },
              ]}
              onPress={() => setTempMinExp(opt.value)}
            >
              <Text
                style={[
                  styles.chipText,
                  { color: tempMinExp === opt.value ? colors.textInverse : colors.textSecondary },
                ]}
              >
                {opt.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Rating */}
        <Text style={[styles.filterTitle, { color: colors.text, marginTop: spacing.md }]}>
          Rating
        </Text>
        <View style={styles.chipRow}>
          {ratingOptions.map((opt) => (
            <TouchableOpacity
              key={opt.label}
              style={[
                styles.chip,
                {
                  backgroundColor:
                    tempMinRating === opt.value ? colors.primary : colors.surfaceMuted,
                  borderColor: tempMinRating === opt.value ? colors.primary : colors.border,
                  borderRadius: borderRadius.full,
                },
              ]}
              onPress={() => setTempMinRating(opt.value)}
            >
              <Text
                style={[
                  styles.chipText,
                  {
                    color:
                      tempMinRating === opt.value ? colors.textInverse : colors.textSecondary,
                  },
                ]}
              >
                {opt.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Max Fee */}
        <Text style={[styles.filterTitle, { color: colors.text, marginTop: spacing.md }]}>
          Consultation Fee
        </Text>
        <View style={styles.chipRow}>
          {feeOptions.map((opt) => (
            <TouchableOpacity
              key={opt.label}
              style={[
                styles.chip,
                {
                  backgroundColor: tempMaxFee === opt.value ? colors.primary : colors.surfaceMuted,
                  borderColor: tempMaxFee === opt.value ? colors.primary : colors.border,
                  borderRadius: borderRadius.full,
                },
              ]}
              onPress={() => setTempMaxFee(opt.value)}
            >
              <Text
                style={[
                  styles.chipText,
                  { color: tempMaxFee === opt.value ? colors.textInverse : colors.textSecondary },
                ]}
              >
                {opt.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Language */}
        <Text style={[styles.filterTitle, { color: colors.text, marginTop: spacing.md }]}>
          Language
        </Text>
        <View style={styles.chipRow}>
          <TouchableOpacity
            style={[
              styles.chip,
              {
                backgroundColor: !tempLanguage ? colors.primary : colors.surfaceMuted,
                borderColor: !tempLanguage ? colors.primary : colors.border,
                borderRadius: borderRadius.full,
              },
            ]}
            onPress={() => setTempLanguage(undefined)}
          >
            <Text
              style={[
                styles.chipText,
                { color: !tempLanguage ? colors.textInverse : colors.textSecondary },
              ]}
            >
              Any Language
            </Text>
          </TouchableOpacity>
          {LANGUAGES_LIST.map((lang) => (
            <TouchableOpacity
              key={lang}
              style={[
                styles.chip,
                {
                  backgroundColor: tempLanguage === lang ? colors.primary : colors.surfaceMuted,
                  borderColor: tempLanguage === lang ? colors.primary : colors.border,
                  borderRadius: borderRadius.full,
                },
              ]}
              onPress={() => setTempLanguage(lang)}
            >
              <Text
                style={[
                  styles.chipText,
                  { color: tempLanguage === lang ? colors.textInverse : colors.textSecondary },
                ]}
              >
                {lang}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {/* Action Buttons */}
      <View style={[styles.actionRow, { borderTopColor: colors.borderSubtle }]}>
        <Button
          title="Reset All"
          onPress={handleReset}
          variant="outline"
          style={styles.actionBtn}
        />
        <Button
          title="Apply Filters"
          onPress={handleApply}
          variant="primary"
          style={styles.actionBtn}
        />
      </View>
    </BottomSheet>
  );
};

const styles = StyleSheet.create({
  scrollArea: {
    maxHeight: 450,
  },
  filterTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 8,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 8,
  },
  chip: {
    borderWidth: 1,
    paddingVertical: 6,
    paddingHorizontal: 12,
    marginRight: 8,
    marginBottom: 8,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 16,
    borderTopWidth: 1,
    marginTop: 8,
  },
  actionBtn: {
    flex: 1,
    marginHorizontal: 4,
  },
});
