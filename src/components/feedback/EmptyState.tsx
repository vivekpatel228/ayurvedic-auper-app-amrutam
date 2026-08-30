import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../core/theme';
import { Button } from '../ui/Button';

export interface EmptyStateProps {
  title: string;
  description?: string;
  message?: string;
  iconName?: keyof typeof Ionicons.glyphMap;
  icon?: string;
  actionTitle?: string;
  actionLabel?: string;
  onAction?: () => void;
  style?: ViewStyle;
  testID?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  message,
  iconName,
  icon,
  actionTitle,
  actionLabel,
  onAction,
  style,
  testID,
}) => {
  const { colors, spacing, borderRadius } = useTheme();
  const displayDesc = description || message;
  const displayIcon = (iconName || icon || 'file-tray-outline') as keyof typeof Ionicons.glyphMap;
  const displayAction = actionTitle || actionLabel;

  return (
    <View style={[styles.container, { padding: spacing.xxl }, style]} testID={testID}>
      <View
        style={[
          styles.iconCircle,
          {
            backgroundColor: colors.surfaceMuted,
            borderRadius: borderRadius.full,
            width: 80,
            height: 80,
          },
        ]}
      >
        <Ionicons name={displayIcon} size={40} color={colors.primary} />
      </View>

      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>

      {displayDesc && (
        <Text style={[styles.description, { color: colors.textSecondary }]}>
          {displayDesc}
        </Text>
      )}

      {displayAction && onAction && (
        <Button
          title={displayAction}
          onPress={onAction}
          variant="outline"
          size="md"
          style={styles.actionBtn}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    minHeight: 280,
  },
  iconCircle: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 300,
    marginBottom: 20,
  },
  actionBtn: {
    marginTop: 8,
    minWidth: 160,
  },
});
