import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BottomSheet } from '../../../components/ui/BottomSheet';
import { RecordSortOption } from '../../../mocks/handlers/healthRecordApiHandler';
import { useTheme } from '../../../core/theme';

export interface RecordSortModalProps {
  visible: boolean;
  onClose: () => void;
  selectedSort: RecordSortOption;
  onSelectSort: (sort: RecordSortOption) => void;
}

const SORT_OPTIONS: { key: RecordSortOption; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { key: 'date_desc', label: 'Date: Newest First', icon: 'calendar-outline' },
  { key: 'date_asc', label: 'Date: Oldest First', icon: 'calendar-number-outline' },
  { key: 'title_asc', label: 'Record Title (A to Z)', icon: 'text-outline' },
  { key: 'title_desc', label: 'Record Title (Z to A)', icon: 'text-outline' },
  { key: 'doctor_asc', label: 'Physician Name (A to Z)', icon: 'person-outline' },
];

export const RecordSortModal: React.FC<RecordSortModalProps> = ({
  visible,
  onClose,
  selectedSort,
  onSelectSort,
}) => {
  const { colors, borderRadius } = useTheme();

  return (
    <BottomSheet visible={visible} onClose={onClose} title="Sort Health Records By">
      <View style={styles.container}>
        {SORT_OPTIONS.map((option) => {
          const isSelected = selectedSort === option.key;

          return (
            <TouchableOpacity
              key={option.key}
              style={[
                styles.sortItem,
                {
                  borderBottomColor: colors.borderSubtle,
                  backgroundColor: isSelected ? colors.surfaceMuted : 'transparent',
                  borderRadius: borderRadius.sm,
                },
              ]}
              onPress={() => {
                onSelectSort(option.key);
                onClose();
              }}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
            >
              <View style={styles.leftRow}>
                <Ionicons
                  name={option.icon}
                  size={20}
                  color={isSelected ? colors.primary : colors.textSecondary}
                  style={styles.icon}
                />
                <Text
                  style={[
                    styles.label,
                    {
                      color: isSelected ? colors.primary : colors.text,
                      fontWeight: isSelected ? '700' : '500',
                    },
                  ]}
                >
                  {option.label}
                </Text>
              </View>

              {isSelected && (
                <Ionicons name="checkmark-circle" size={20} color={colors.primary} />
              )}
            </TouchableOpacity>
          );
        })}
      </View>
    </BottomSheet>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 8,
  },
  sortItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
  },
  leftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  icon: {
    marginRight: 12,
  },
  label: {
    fontSize: 14,
  },
});
