import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { HealthRecord, RecordAttachment } from '../../../mocks/generators/healthRecordGenerator';
import { useTheme } from '../../../core/theme';
import { formatDate } from '../../../core/utils/dateUtils';
import { ScreenContainer } from '../../../components/layout/ScreenContainer';
import { Header } from '../../../components/layout/Header';
import { Badge } from '../../../components/ui/Badge';
import { Tag } from '../../../components/ui/Tag';
import { AttachmentViewerModal } from '../components/AttachmentViewerModal';

export interface RecordDetailScreenProps {
  route: { params: { record: HealthRecord } };
  navigation: any;
}

export const RecordDetailScreen: React.FC<RecordDetailScreenProps> = ({
  route,
  navigation,
}) => {
  const { record } = route.params;
  const { colors, borderRadius, shadows } = useTheme();

  const [activeAttachment, setActiveAttachment] = useState<RecordAttachment | null>(null);

  const getRecordTypeVariant = () => {
    switch (record.type) {
      case 'Lab Report':
        return 'info' as const;
      case 'Prescription':
        return 'success' as const;
      case 'Consultation':
        return 'primary' as const;
      case 'Vaccination':
        return 'secondary' as const;
      case 'Allergy':
      default:
        return 'warning' as const;
    }
  };

  return (
    <ScreenContainer testID="record-detail-screen">
      <Header
        title={record.type}
        showBack
        onBack={() => navigation.goBack()}
      />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Main Card */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.card,
              borderRadius: borderRadius.md,
              borderColor: colors.borderSubtle,
            },
            shadows.card,
          ]}
        >
          {/* Header Row */}
          <View style={styles.headerRow}>
            <Badge label={record.type} variant={getRecordTypeVariant()} size="md" />
            <Text style={[styles.dateText, { color: colors.textMuted }]}>
              {formatDate(record.date)}
            </Text>
          </View>

          {/* Title */}
          <Text style={[styles.title, { color: colors.text }]}>{record.title}</Text>

          {/* Doctor and Clinic */}
          <View style={styles.docSection}>
            <View style={styles.docRow}>
              <Ionicons name="person-outline" size={16} color={colors.primary} />
              <Text style={[styles.docName, { color: colors.text }]}>{record.doctor}</Text>
            </View>
            <View style={styles.docRow}>
              <Ionicons name="business-outline" size={16} color={colors.textMuted} />
              <Text style={[styles.clinicName, { color: colors.textSecondary }]}>
                {record.metadata.clinicOrLab}
              </Text>
            </View>
          </View>
        </View>

        {/* Clinical Notes */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.card,
              borderRadius: borderRadius.md,
              borderColor: colors.borderSubtle,
            },
            shadows.subtle,
          ]}
        >
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Clinical Observations & Diagnosis
          </Text>
          <Text style={[styles.description, { color: colors.textSecondary }]}>
            {record.description}
          </Text>
        </View>

        {/* Biometrics & Dosha Profile */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.card,
              borderRadius: borderRadius.md,
              borderColor: colors.borderSubtle,
            },
            shadows.subtle,
          ]}
        >
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Recorded Biometrics</Text>
          <View style={styles.vitalsGrid}>
            <View style={[styles.vitalBox, { backgroundColor: colors.surfaceMuted, borderRadius: borderRadius.sm }]}>
              <Ionicons name="heart-outline" size={18} color={colors.error} />
              <Text style={[styles.vitalLabel, { color: colors.textMuted }]}>Blood Pressure</Text>
              <Text style={[styles.vitalVal, { color: colors.text }]}>
                {record.metadata.bloodPressure || '120/80 mmHg'}
              </Text>
            </View>

            <View style={[styles.vitalBox, { backgroundColor: colors.surfaceMuted, borderRadius: borderRadius.sm }]}>
              <Ionicons name="pulse-outline" size={18} color={colors.primary} />
              <Text style={[styles.vitalLabel, { color: colors.textMuted }]}>Pulse Rate</Text>
              <Text style={[styles.vitalVal, { color: colors.text }]}>
                {record.metadata.pulseRate || '72 bpm'}
              </Text>
            </View>

            <View style={[styles.vitalBox, { backgroundColor: colors.surfaceMuted, borderRadius: borderRadius.sm }]}>
              <Ionicons name="scale-outline" size={18} color={colors.info} />
              <Text style={[styles.vitalLabel, { color: colors.textMuted }]}>Weight</Text>
              <Text style={[styles.vitalVal, { color: colors.text }]}>
                {record.metadata.weightKg ? `${record.metadata.weightKg} kg` : '68.5 kg'}
              </Text>
            </View>

            <View style={[styles.vitalBox, { backgroundColor: colors.surfaceMuted, borderRadius: borderRadius.sm }]}>
              <Ionicons name="leaf-outline" size={18} color={colors.secondaryDark} />
              <Text style={[styles.vitalLabel, { color: colors.textMuted }]}>Dosha Dominance</Text>
              <Text style={[styles.vitalVal, { color: colors.text }]}>
                {record.metadata.doshaDominance || 'Tridoshic'}
              </Text>
            </View>
          </View>
        </View>

        {/* Associated Tags */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.card,
              borderRadius: borderRadius.md,
              borderColor: colors.borderSubtle,
            },
            shadows.subtle,
          ]}
        >
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Associated Tags</Text>
          <View style={styles.tagsRow}>
            {record.tags.map((tag, idx) => (
              <Tag key={idx} label={tag} variant="default" />
            ))}
          </View>
        </View>

        {/* Attached Documents */}
        {record.attachments.length > 0 && (
          <View
            style={[
              styles.card,
              {
                backgroundColor: colors.card,
                borderRadius: borderRadius.md,
                borderColor: colors.borderSubtle,
              },
              shadows.subtle,
            ]}
          >
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Attached Documents ({record.attachments.length})
            </Text>

            {record.attachments.map((att) => (
              <View
                key={att.id}
                style={[
                  styles.attachmentRow,
                  {
                    backgroundColor: colors.surfaceMuted,
                    borderRadius: borderRadius.sm,
                    borderColor: colors.borderSubtle,
                  },
                ]}
              >
                <View style={styles.attLeft}>
                  <Ionicons
                    name={att.type === 'pdf' ? 'document-text' : 'image'}
                    size={24}
                    color={colors.primary}
                  />
                  <View style={styles.attInfo}>
                    <Text style={[styles.attTitle, { color: colors.text }]} numberOfLines={1}>
                      {att.title}
                    </Text>
                    <Text style={[styles.attSize, { color: colors.textMuted }]}>
                      {att.type.toUpperCase()} - {att.fileSize}
                    </Text>
                  </View>
                </View>

                <TouchableOpacity
                  style={[styles.viewDocBtn, { backgroundColor: colors.primary, borderRadius: borderRadius.sm }]}
                  onPress={() => setActiveAttachment(att)}
                  accessibilityRole="button"
                  accessibilityLabel={`View document ${att.title}`}
                >
                  <Text style={styles.viewDocBtnText}>View</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Attachment Viewer Modal */}
      <AttachmentViewerModal
        visible={!!activeAttachment}
        onClose={() => setActiveAttachment(null)}
        attachment={activeAttachment}
      />
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  card: {
    padding: 16,
    borderWidth: 1,
    marginBottom: 14,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  dateText: {
    fontSize: 12,
    fontWeight: '500',
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    lineHeight: 24,
    marginBottom: 12,
  },
  docSection: {
    gap: 6,
  },
  docRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  docName: {
    fontSize: 14,
    fontWeight: '600',
  },
  clinicName: {
    fontSize: 13,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 10,
  },
  description: {
    fontSize: 13,
    lineHeight: 20,
  },
  vitalsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  vitalBox: {
    width: '48.5%',
    padding: 12,
  },
  vitalLabel: {
    fontSize: 11,
    marginTop: 4,
  },
  vitalVal: {
    fontSize: 14,
    fontWeight: '700',
    marginTop: 2,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  attachmentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderWidth: 1,
    marginBottom: 8,
  },
  attLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 10,
    gap: 10,
  },
  attInfo: {
    flex: 1,
  },
  attTitle: {
    fontSize: 13,
    fontWeight: '600',
  },
  attSize: {
    fontSize: 11,
    marginTop: 2,
  },
  viewDocBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  viewDocBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
});
