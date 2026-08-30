import React from 'react';
import {
  Modal as RNModal,
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { RecordAttachment } from '../../../mocks/generators/healthRecordGenerator';
import { useTheme } from '../../../core/theme';
import { useToast } from '../../../components/feedback/ToastContext';
import { Button } from '../../../components/ui/Button';

export interface AttachmentViewerModalProps {
  visible: boolean;
  onClose: () => void;
  attachment: RecordAttachment | null;
}

export const AttachmentViewerModal: React.FC<AttachmentViewerModalProps> = ({
  visible,
  onClose,
  attachment,
}) => {
  const { colors, borderRadius, shadows } = useTheme();
  const { showSuccess } = useToast();

  if (!attachment) return null;

  const handleDownload = () => {
    showSuccess(`Downloaded ${attachment.title} (${attachment.fileSize})`);
  };

  const isPdf = attachment.type === 'pdf';

  return (
    <RNModal visible={visible} animationType="fade" transparent onRequestClose={onClose}>
      <SafeAreaView edges={['top', 'bottom', 'left', 'right']} style={styles.backdrop}>
        <View style={[styles.container, { backgroundColor: colors.surface, borderRadius: borderRadius.lg }, shadows.floating]}>
          {/* Header */}
          <View style={[styles.header, { borderBottomColor: colors.borderSubtle }]}>
            <View style={styles.headerInfo}>
              <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
                {attachment.title}
              </Text>
              <Text style={[styles.fileInfo, { color: colors.textMuted }]}>
                {attachment.type.toUpperCase()} - {attachment.fileSize}
              </Text>
            </View>

            <TouchableOpacity
              onPress={onClose}
              style={styles.closeBtn}
              accessibilityRole="button"
              accessibilityLabel="Close document viewer"
            >
              <Ionicons name="close" size={24} color={colors.text} />
            </TouchableOpacity>
          </View>

          {/* Content Preview */}
          <View style={styles.previewArea}>
            {isPdf ? (
              <View
                style={[
                  styles.pdfPlaceholder,
                  {
                    backgroundColor: colors.surfaceMuted,
                    borderRadius: borderRadius.md,
                    borderColor: colors.borderSubtle,
                  },
                ]}
              >
                <Ionicons name="document-text" size={64} color={colors.primary} />
                <Text style={[styles.pdfTitle, { color: colors.text }]}>{attachment.title}</Text>
                <Text style={[styles.pdfDesc, { color: colors.textSecondary }]}>
                  Authentic clinical lab document certified by NABL & Ayurvedic Clinical Board.
                </Text>
              </View>
            ) : (
              <Image
                source={{ uri: attachment.uri }}
                style={[styles.imagePreview, { borderRadius: borderRadius.md }]}
                resizeMode="contain"
              />
            )}
          </View>

          {/* Footer Actions */}
          <View style={[styles.footer, { borderTopColor: colors.borderSubtle }]}>
            <Button
              title="Download Document"
              variant="primary"
              size="md"
              onPress={handleDownload}
              leftIcon={<Ionicons name="download-outline" size={18} color="#FFFFFF" />}
              style={styles.downloadBtn}
            />
          </View>
        </View>
      </SafeAreaView>
    </RNModal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  container: {
    width: '100%',
    maxHeight: '90%',
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
  },
  headerInfo: {
    flex: 1,
    marginRight: 10,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
  },
  fileInfo: {
    fontSize: 12,
    marginTop: 2,
  },
  closeBtn: {
    padding: 4,
  },
  previewArea: {
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 280,
  },
  pdfPlaceholder: {
    width: '100%',
    padding: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  pdfTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginTop: 12,
    textAlign: 'center',
  },
  pdfDesc: {
    fontSize: 12,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 18,
    maxWidth: 280,
  },
  imagePreview: {
    width: '100%',
    height: 320,
  },
  footer: {
    padding: 16,
    borderTopWidth: 1,
  },
  downloadBtn: {
    width: '100%',
  },
});
