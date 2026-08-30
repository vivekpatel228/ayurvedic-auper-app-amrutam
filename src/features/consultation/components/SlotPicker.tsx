import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { TimeSlot } from '../../../mocks/generators/doctorGenerator';
import { useTheme } from '../../../core/theme';
import { formatTime, generateNextSevenDays } from '../../../core/utils/dateUtils';
import { LoadingIndicator } from '../../../components/feedback/LoadingIndicator';

export interface SlotPickerProps {
  selectedDate: string;
  onSelectDate: (date: string) => void;
  slots: TimeSlot[];
  selectedSlot: TimeSlot | null;
  onSelectSlot: (slot: TimeSlot) => void;
  isLoading?: boolean;
}

export const SlotPicker: React.FC<SlotPickerProps> = ({
  selectedDate,
  onSelectDate,
  slots,
  selectedSlot,
  onSelectSlot,
  isLoading = false,
}) => {
  const { colors, borderRadius, spacing } = useTheme();
  const availableDates = generateNextSevenDays();

  const morningSlots = slots.filter((s) => s.period === 'Morning');
  const afternoonSlots = slots.filter((s) => s.period === 'Afternoon');
  const eveningSlots = slots.filter((s) => s.period === 'Evening');

  const renderSlotGrid = (periodSlots: TimeSlot[], title: string, iconName: keyof typeof Ionicons.glyphMap) => {
    if (periodSlots.length === 0) return null;

    return (
      <View style={styles.periodSection}>
        <View style={styles.periodHeader}>
          <Ionicons name={iconName} size={16} color={colors.secondary} style={styles.periodIcon} />
          <Text style={[styles.periodTitle, { color: colors.text }]}>{title}</Text>
        </View>

        <View style={styles.slotGrid}>
          {periodSlots.map((slot) => {
            const isSelected = selectedSlot?.id === slot.id;
            const isDisabled = slot.isBooked || slot.isExpired;

            return (
              <TouchableOpacity
                key={slot.id}
                style={[
                  styles.slotChip,
                  {
                    backgroundColor: isSelected
                      ? colors.primary
                      : isDisabled
                      ? colors.surfaceMuted
                      : colors.surface,
                    borderColor: isSelected
                      ? colors.primary
                      : isDisabled
                      ? colors.borderSubtle
                      : colors.border,
                    borderRadius: borderRadius.sm,
                  },
                ]}
                onPress={() => !isDisabled && onSelectSlot(slot)}
                disabled={isDisabled}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityLabel={`${formatTime(slot.time)} slot, ${
                  slot.isBooked ? 'Booked' : slot.isExpired ? 'Expired' : 'Available'
                }`}
              >
                <Text
                  style={[
                    styles.slotTimeText,
                    {
                      color: isSelected
                        ? colors.textInverse
                        : isDisabled
                        ? colors.textMuted
                        : colors.text,
                      textDecorationLine: slot.isExpired ? 'line-through' : 'none',
                    },
                  ]}
                >
                  {formatTime(slot.time)}
                </Text>
                {slot.isBooked && (
                  <Text style={[styles.slotSubText, { color: colors.error }]}>Booked</Text>
                )}
                {slot.isExpired && (
                  <Text style={[styles.slotSubText, { color: colors.textMuted }]}>Passed</Text>
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.sectionTitle, { color: colors.text }]}>Select Appointment Date</Text>

      {/* Date Carousel */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={[styles.dateScroll, { paddingVertical: spacing.sm }]}
      >
        {availableDates.map((day) => {
          const isSelected = selectedDate === day.date;
          return (
            <TouchableOpacity
              key={day.date}
              style={[
                styles.dateCard,
                {
                  backgroundColor: isSelected ? colors.primary : colors.surface,
                  borderColor: isSelected ? colors.primary : colors.border,
                  borderRadius: borderRadius.md,
                },
              ]}
              onPress={() => onSelectDate(day.date)}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel={`${day.dayName}, ${day.formatted}`}
            >
              <Text
                style={[
                  styles.dayNameText,
                  { color: isSelected ? colors.textInverse : colors.textSecondary },
                ]}
              >
                {day.dayName}
              </Text>
              <Text
                style={[
                  styles.dateFormattedText,
                  { color: isSelected ? colors.textInverse : colors.text },
                ]}
              >
                {day.formatted}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Slots Section */}
      <Text style={[styles.sectionTitle, { color: colors.text, marginTop: 16 }]}>
        Available Time Slots
      </Text>

      {isLoading ? (
        <LoadingIndicator size="small" label="Checking real-time doctor slots..." />
      ) : slots.length === 0 ? (
        <View style={[styles.emptySlots, { backgroundColor: colors.surfaceMuted, borderRadius: borderRadius.md }]}>
          <Ionicons name="calendar-outline" size={24} color={colors.textMuted} />
          <Text style={[styles.emptySlotsText, { color: colors.textSecondary }]}>
            No available slots on this date. Please select another day.
          </Text>
        </View>
      ) : (
        <>
          {renderSlotGrid(morningSlots, 'Morning Slots', 'sunny-outline')}
          {renderSlotGrid(afternoonSlots, 'Afternoon Slots', 'partly-sunny-outline')}
          {renderSlotGrid(eveningSlots, 'Evening Slots', 'moon-outline')}
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 8,
  },
  dateScroll: {
    paddingRight: 16,
  },
  dateCard: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderWidth: 1,
    marginRight: 10,
    alignItems: 'center',
    minWidth: 78,
  },
  dayNameText: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 4,
  },
  dateFormattedText: {
    fontSize: 13,
    fontWeight: '700',
  },
  periodSection: {
    marginTop: 12,
  },
  periodHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  periodIcon: {
    marginRight: 6,
  },
  periodTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  slotGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  slotChip: {
    borderWidth: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginRight: 8,
    marginBottom: 8,
    minWidth: 80,
    alignItems: 'center',
    justifyContent: 'center',
  },
  slotTimeText: {
    fontSize: 13,
    fontWeight: '600',
  },
  slotSubText: {
    fontSize: 9,
    fontWeight: '500',
    marginTop: 2,
  },
  emptySlots: {
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 12,
  },
  emptySlotsText: {
    marginTop: 8,
    fontSize: 13,
    textAlign: 'center',
  },
});
