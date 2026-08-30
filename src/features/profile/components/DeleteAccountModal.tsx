import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BottomSheet } from '../../../components/ui/BottomSheet';
import { Button } from '../../../components/ui/Button';
import { useTheme } from '../../../core/theme';

export interface DeleteAccountModalProps {
  visible: boolean;
  onClose: () => void;
  onConfirmDelete: () => void;
}

export const DeleteAccountModal: React.FC<DeleteAccountModalProps> = ({
  visible,
  onClose,
  onConfirmDelete,
}) => {
  const { colors, borderRadius } = useTheme();

  return (
    <BottomSheet visible={visible} onClose={onClose} title="Delete Account">
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.container}
      >
        {/* Warning Banner */}
        <View
          style={[
            styles.warningCard,
            {
              backgroundColor: '#FEE2E2',
              borderColor: '#FCA5A5',
              borderRadius: borderRadius.md,
            },
          ]}
        >
          <Ionicons name="warning" size={26} color="#DC2626" />
          <View style={styles.warningTextContainer}>
            <Text style={styles.warningTitle}>Clear Orders & Bookings</Text>
            <Text style={styles.warningSub}>
              This will clear all your placed orders and doctor booking records. Your profile details will remain preserved.
            </Text>
          </View>
        </View>

        {/* Data Clearance Details */}
        <Text style={[styles.infoSectionTitle, { color: colors.text }]}>
          What will be cleared:
        </Text>

        <View
          style={[
            styles.infoBox,
            {
              backgroundColor: colors.surfaceMuted,
              borderColor: colors.borderSubtle,
              borderRadius: borderRadius.sm,
            },
          ]}
        >
          <View style={styles.infoRow}>
            <Ionicons name="bag-remove-outline" size={18} color="#DC2626" />
            <Text style={[styles.infoRowText, { color: colors.textSecondary }]}>
              All placed shop order records and tracking IDs
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Ionicons name="calendar-outline" size={18} color="#DC2626" />
            <Text style={[styles.infoRowText, { color: colors.textSecondary }]}>
              All upcoming, pending, and scheduled doctor appointments
            </Text>
          </View>
        </View>

        <Text style={[styles.disclaimerText, { color: colors.textMuted }]}>
          Your user profile information and app settings will NOT be removed.
        </Text>

        {/* Action Buttons */}
        <View style={styles.actionsRow}>
          <Button
            title="Clear Orders & Bookings"
            variant="destructive"
            size="md"
            onPress={onConfirmDelete}
            leftIcon={<Ionicons name="trash" size={18} color="#FFFFFF" />}
            style={styles.deleteBtn}
          />

          <Button
            title="Cancel"
            variant="outline"
            size="md"
            onPress={onClose}
            style={styles.cancelBtn}
          />
        </View>
      </ScrollView>
    </BottomSheet>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 8,
    paddingBottom: 24,
  },
  warningCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderWidth: 1,
    marginBottom: 16,
  },
  warningTextContainer: {
    marginLeft: 12,
    flex: 1,
  },
  warningTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#991B1B',
  },
  warningSub: {
    fontSize: 12,
    color: '#7F1D1D',
    marginTop: 2,
    lineHeight: 16,
  },
  infoSectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 8,
  },
  infoBox: {
    padding: 12,
    borderWidth: 1,
    gap: 10,
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  infoRowText: {
    fontSize: 12,
    lineHeight: 17,
    flex: 1,
  },
  disclaimerText: {
    fontSize: 11,
    lineHeight: 16,
    marginBottom: 18,
    textAlign: 'center',
  },
  actionsRow: {
    gap: 10,
  },
  deleteBtn: {
    width: '100%',
  },
  cancelBtn: {
    width: '100%',
  },
});
