import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../core/theme';
import { Button } from '../ui/Button';

export interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  retryTitle?: string;
  style?: ViewStyle;
  testID?: string;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'Unable to Load Content',
  message,
  onRetry,
  retryTitle = 'Try Again',
  style,
  testID,
}) => {
  const { colors, spacing, borderRadius } = useTheme();

  return (
    <View style={[styles.container, { padding: spacing.xxl }, style]} testID={testID}>
      <View
        style={[
          styles.iconCircle,
          {
            backgroundColor: colors.errorLight,
            borderRadius: borderRadius.full,
            width: 80,
            height: 80,
          },
        ]}
      >
        <Ionicons name="alert-circle-outline" size={42} color={colors.error} />
      </View>

      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>

      <Text style={[styles.message, { color: colors.textSecondary }]}>
        {message}
      </Text>

      {onRetry && (
        <Button
          title={retryTitle}
          onPress={onRetry}
          variant="primary"
          size="md"
          leftIcon={<Ionicons name="refresh" size={16} color="#FFFFFF" />}
          style={styles.retryBtn}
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
  message: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 320,
    marginBottom: 20,
  },
  retryBtn: {
    marginTop: 8,
    minWidth: 160,
  },
});
