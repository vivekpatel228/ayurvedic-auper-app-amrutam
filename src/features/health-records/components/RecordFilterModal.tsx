import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { BottomSheet } from '../../../components/ui/BottomSheet';
import { Button } from '../../../components/ui/Button';
import { HealthRecordType } from '../../../mocks/generators/healthRecordGenerator';
import { HealthRecordFilterParams } from '../../../mocks/handlers/healthRecordApiHandler';
import { HEALTH_RECORD_TYPES, HEALTH_TAGS } from '../../../mocks/datasets/ayurvedicData';
import { useTheme } from '../../../core/theme';

export interface RecordFilterModalProps {
  visible: boolean;
  onClose: () => void;
  filters: HealthRecordFilterParams;
  onApply: (newFilters: Partial<HealthRecordFilterParams>) => void;
  onReset: () => void;
}

export const RecordFilterModal: React.FC<RecordFilterModalProps> = ({
  visible,
  onClose,
  filters,
  onApply,
  onReset,
}) => {
  const { colors, borderRadius } = useTheme();

  const [type, setType] = useState<HealthRecordType | undefined>(filters.type);
  const [tag, setTag] = useState<string | undefined>(filters.tag);

  useEffect(() => {
    setType(filters.type);
    setTag(filters.tag);
  }, [filters, visible]);

  const handleApply = () => {
    onApply({ type, tag });
    onClose();
  };

  const handleReset = () => {
    setType(undefined);
    setTag(undefined);
    onReset();
    onClose();
  };

  return (
    <BottomSheet visible={visible} onClose={onClose} title="Filter Health Records">
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.container}>
        {/* Record Types */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Record Category</Text>
          <View style={styles.chipRow}>
            <TouchableOpacity
              style={[
                styles.chip,
                {
                  backgroundColor: !type ? colors.primary : colors.surfaceMuted,
                  borderRadius: borderRadius.full,
                },
              ]}
              onPress={() => setType(undefined)}
            >
              <Text style={[styles.chipText, { color: !type ? '#FFFFFF' : colors.textSecondary }]}>
                All Categories
              </Text>
            </TouchableOpacity>

            {HEALTH_RECORD_TYPES.map((t) => {
              const isSelected = type === t;
              return (
                <TouchableOpacity
                  key={t}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: isSelected ? colors.primary : colors.surfaceMuted,
                      borderRadius: borderRadius.full,
                    },
                  ]}
                  onPress={() => setType(isSelected ? undefined : t)}
                >
                  <Text
                    style={[
                      styles.chipText,
                      { color: isSelected ? '#FFFFFF' : colors.textSecondary },
                    ]}
                  >
                    {t}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Health Tags */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Ayurvedic Condition & Tag</Text>
          <View style={styles.chipRow}>
            <TouchableOpacity
              style={[
                styles.chip,
                {
                  backgroundColor: !tag ? colors.primary : colors.surfaceMuted,
                  borderRadius: borderRadius.full,
                },
              ]}
              onPress={() => setTag(undefined)}
            >
              <Text style={[styles.chipText, { color: !tag ? '#FFFFFF' : colors.textSecondary }]}>
                All Tags
              </Text>
            </TouchableOpacity>

            {HEALTH_TAGS.map((tg) => {
              const isSelected = tag === tg;
              return (
                <TouchableOpacity
                  key={tg}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: isSelected ? colors.primary : colors.surfaceMuted,
                      borderRadius: borderRadius.full,
                    },
                  ]}
                  onPress={() => setTag(isSelected ? undefined : tg)}
                >
                  <Text
                    style={[
                      styles.chipText,
                      { color: isSelected ? '#FFFFFF' : colors.textSecondary },
                    ]}
                  >
                    {tg}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionRow}>
          <Button
            title="Reset"
            variant="outline"
            onPress={handleReset}
            style={styles.actionBtn}
          />
          <Button
            title="Apply Filters"
            variant="primary"
            onPress={handleApply}
            style={styles.actionBtn}
          />
        </View>
      </ScrollView>
    </BottomSheet>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingBottom: 24,
  },
  section: {
    marginTop: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 10,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  actionRow: {
    flexDirection: 'row',
    marginTop: 24,
    marginBottom: 16,
    gap: 12,
  },
  actionBtn: {
    flex: 1,
  },
});
