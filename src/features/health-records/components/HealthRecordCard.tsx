import React, { memo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { HealthRecord, HealthRecordType } from '../../../mocks/generators/healthRecordGenerator';
import { useTheme } from '../../../core/theme';
import { formatDate } from '../../../core/utils/dateUtils';
import { Badge } from '../../../components/ui/Badge';
import { Tag } from '../../../components/ui/Tag';

export interface HealthRecordCardProps {
  record: HealthRecord;
  onPress: (record: HealthRecord) => void;
  onViewAttachment?: (record: HealthRecord) => void;
  testID?: string;
}

export const HealthRecordCard = memo<HealthRecordCardProps>(
  ({ record, onPress, onViewAttachment, testID }) => {
    const { colors, borderRadius, shadows } = useTheme();

    const getRecordTypeBadge = (type: HealthRecordType) => {
      switch (type) {
        case 'Lab Report':
          return { variant: 'info' as const, icon: 'flask-outline' as const };
        case 'Prescription':
          return { variant: 'success' as const, icon: 'document-text-outline' as const };
        case 'Consultation':
          return { variant: 'primary' as const, icon: 'medkit-outline' as const };
        case 'Vaccination':
          return { variant: 'secondary' as const, icon: 'shield-checkmark-outline' as const };
        case 'Allergy':
        default:
          return { variant: 'warning' as const, icon: 'alert-circle-outline' as const };
      }
    };

    const typeConfig = getRecordTypeBadge(record.type);

    return (
      <TouchableOpacity
        style={[
          styles.container,
          {
            backgroundColor: colors.card,
            borderRadius: borderRadius.md,
            borderColor: colors.borderSubtle,
          },
          shadows.card,
        ]}
        onPress={() => onPress(record)}
        activeOpacity={0.88}
        testID={testID || `record-card-${record.id}`}
        accessibilityRole="button"
        accessibilityLabel={`${record.type}: ${record.title}, by ${record.doctor}, dated ${formatDate(
          record.date
        )}`}
      >
        {/* Card Header: Type Badge & Date */}
        <View style={styles.headerRow}>
          <View style={styles.typeBadgeRow}>
            <Badge
              label={record.type}
              variant={typeConfig.variant}
              size="sm"
            />
            {record.metadata.doshaDominance && (
              <View
                style={[
                  styles.doshaBadge,
                  { backgroundColor: colors.surfaceMuted, borderRadius: borderRadius.sm },
                ]}
              >
                <Ionicons name="leaf-outline" size={12} color={colors.primary} />
                <Text style={[styles.doshaText, { color: colors.textSecondary }]}>
                  {record.metadata.doshaDominance}
                </Text>
              </View>
            )}
          </View>

          <Text style={[styles.dateText, { color: colors.textMuted }]}>
            {formatDate(record.date)}
          </Text>
        </View>

        {/* Title */}
        <Text style={[styles.title, { color: colors.text }]} numberOfLines={2}>
          {record.title}
        </Text>

        {/* Doctor & Clinic */}
        <View style={styles.metaRow}>
          <Ionicons name="person-outline" size={14} color={colors.secondaryDark} />
          <Text style={[styles.doctorText, { color: colors.secondaryDark }]} numberOfLines={1}>
            {record.doctor}
          </Text>
        </View>
        <Text style={[styles.clinicText, { color: colors.textMuted }]} numberOfLines={1}>
          {record.metadata.clinicOrLab}
        </Text>

        {/* Description / Clinical Notes */}
        <Text style={[styles.description, { color: colors.textSecondary }]} numberOfLines={2}>
          {record.description}
        </Text>

        {/* Vitals Summary Pill Row */}
        {(record.metadata.bloodPressure || record.metadata.pulseRate || record.metadata.weightKg) && (
          <View style={styles.vitalsRow}>
            {record.metadata.bloodPressure && (
              <View style={[styles.vitalPill, { backgroundColor: colors.surfaceMuted }]}>
                <Ionicons name="heart-outline" size={12} color={colors.error} />
                <Text style={[styles.vitalText, { color: colors.text }]}>
                  BP: {record.metadata.bloodPressure}
                </Text>
              </View>
            )}
            {record.metadata.pulseRate && (
              <View style={[styles.vitalPill, { backgroundColor: colors.surfaceMuted }]}>
                <Ionicons name="pulse-outline" size={12} color={colors.primary} />
                <Text style={[styles.vitalText, { color: colors.text }]}>
                  Pulse: {record.metadata.pulseRate}
                </Text>
              </View>
            )}
            {record.metadata.weightKg && (
              <View style={[styles.vitalPill, { backgroundColor: colors.surfaceMuted }]}>
                <Ionicons name="scale-outline" size={12} color={colors.info} />
                <Text style={[styles.vitalText, { color: colors.text }]}>
                  {record.metadata.weightKg} kg
                </Text>
              </View>
            )}
          </View>
        )}

        {/* Divider */}
        <View style={[styles.divider, { backgroundColor: colors.borderSubtle }]} />

        {/* Bottom Row: Tags & Attachments */}
        <View style={styles.bottomRow}>
          <View style={styles.tagsContainer}>
            {record.tags.slice(0, 2).map((tag, idx) => (
              <Tag key={idx} label={tag} variant="default" style={styles.tagItem} />
            ))}
            {record.tags.length > 2 && (
              <Text style={[styles.moreTagsText, { color: colors.textMuted }]}>
                +{record.tags.length - 2}
              </Text>
            )}
          </View>

          {record.attachments.length > 0 && (
            <TouchableOpacity
              style={[
                styles.attachmentBtn,
                { backgroundColor: colors.surfaceMuted, borderRadius: borderRadius.sm },
              ]}
              onPress={() => onViewAttachment ? onViewAttachment(record) : onPress(record)}
              accessibilityRole="button"
              accessibilityLabel={`${record.attachments.length} attachments available`}
            >
              <Ionicons name="attach-outline" size={14} color={colors.primary} />
              <Text style={[styles.attachmentText, { color: colors.primary }]}>
                {record.attachments.length} {record.attachments.length === 1 ? 'Doc' : 'Docs'}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </TouchableOpacity>
    );
  }
);

HealthRecordCard.displayName = 'HealthRecordCard';

const styles = StyleSheet.create({
  container: {
    padding: 16,
    borderWidth: 1,
    marginBottom: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  typeBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  doshaBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 2,
    gap: 4,
  },
  doshaText: {
    fontSize: 11,
    fontWeight: '600',
  },
  dateText: {
    fontSize: 12,
    fontWeight: '500',
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 20,
    marginBottom: 6,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  doctorText: {
    fontSize: 13,
    fontWeight: '600',
  },
  clinicText: {
    fontSize: 11,
    marginTop: 2,
    marginBottom: 8,
  },
  description: {
    fontSize: 12,
    lineHeight: 17,
    marginBottom: 10,
  },
  vitalsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 8,
  },
  vitalPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    gap: 4,
  },
  vitalText: {
    fontSize: 11,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    marginVertical: 10,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tagsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    flexWrap: 'wrap',
  },
  tagItem: {
    marginBottom: 0,
    marginRight: 6,
    paddingVertical: 3,
    paddingHorizontal: 8,
  },
  moreTagsText: {
    fontSize: 11,
    marginLeft: 2,
  },
  attachmentBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    gap: 4,
  },
  attachmentText: {
    fontSize: 12,
    fontWeight: '700',
  },
});
