import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../../core/theme';

export interface VitalsSummaryCardProps {
  bloodPressure?: string;
  pulseRate?: string;
  weightKg?: number;
  dosha?: string;
  onPressDetails?: () => void;
  style?: ViewStyle;
}

export const VitalsSummaryCard: React.FC<VitalsSummaryCardProps> = ({
  bloodPressure = '120/80 mmHg',
  pulseRate = '72 bpm',
  weightKg = 68.5,
  dosha = 'Pitta-Vata',
  onPressDetails,
  style,
}) => {
  const { colors, borderRadius, shadows } = useTheme();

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
        style,
      ]}
      onPress={onPressDetails}
      activeOpacity={0.88}
      disabled={!onPressDetails}
      accessibilityRole="button"
      accessibilityLabel="Latest Recorded Vitals and Dosha Profile"
    >
      <View style={styles.header}>
        <View style={styles.headerTitleRow}>
          <Ionicons name="pulse" size={18} color={colors.primary} />
          <Text style={[styles.headerTitle, { color: colors.text }]}>Latest Recorded Vitals</Text>
        </View>
        <Text style={[styles.statusTag, { color: colors.success, backgroundColor: colors.successLight }]}>
          Optimal Agni
        </Text>
      </View>

      <View style={styles.grid}>
        {/* Blood Pressure */}
        <View style={[styles.gridItem, { backgroundColor: colors.surfaceMuted, borderRadius: borderRadius.sm }]}>
          <Ionicons name="heart-outline" size={16} color={colors.error} />
          <Text style={[styles.itemLabel, { color: colors.textMuted }]}>Blood Pressure</Text>
          <Text style={[styles.itemValue, { color: colors.text }]}>{bloodPressure}</Text>
        </View>

        {/* Pulse Rate */}
        <View style={[styles.gridItem, { backgroundColor: colors.surfaceMuted, borderRadius: borderRadius.sm }]}>
          <Ionicons name="analytics-outline" size={16} color={colors.primary} />
          <Text style={[styles.itemLabel, { color: colors.textMuted }]}>Pulse Rate</Text>
          <Text style={[styles.itemValue, { color: colors.text }]}>{pulseRate}</Text>
        </View>

        {/* Body Weight */}
        <View style={[styles.gridItem, { backgroundColor: colors.surfaceMuted, borderRadius: borderRadius.sm }]}>
          <Ionicons name="scale-outline" size={16} color={colors.info} />
          <Text style={[styles.itemLabel, { color: colors.textMuted }]}>Weight</Text>
          <Text style={[styles.itemValue, { color: colors.text }]}>{weightKg} kg</Text>
        </View>

        {/* Dosha Balance */}
        <View style={[styles.gridItem, { backgroundColor: colors.surfaceMuted, borderRadius: borderRadius.sm }]}>
          <Ionicons name="leaf-outline" size={16} color={colors.secondaryDark} />
          <Text style={[styles.itemLabel, { color: colors.textMuted }]}>Prakriti Dosha</Text>
          <Text style={[styles.itemValue, { color: colors.text }]}>{dosha}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    padding: 14,
    borderWidth: 1,
    marginHorizontal: 16,
    marginBottom: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  statusTag: {
    fontSize: 10,
    fontWeight: '700',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  gridItem: {
    width: '48.5%',
    padding: 10,
  },
  itemLabel: {
    fontSize: 11,
    marginTop: 4,
  },
  itemValue: {
    fontSize: 13,
    fontWeight: '700',
    marginTop: 2,
  },
});
