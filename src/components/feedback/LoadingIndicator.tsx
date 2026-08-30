import React from 'react';
import { View, ActivityIndicator, Text, StyleSheet, ViewStyle } from 'react-native';
import { useTheme } from '../../core/theme';

export interface LoadingIndicatorProps {
  label?: string;
  message?: string;
  size?: 'small' | 'large';
  color?: string;
  style?: ViewStyle;
  testID?: string;
}

export const LoadingIndicator: React.FC<LoadingIndicatorProps> = ({
  label,
  message,
  size = 'large',
  color,
  style,
  testID,
}) => {
  const { colors } = useTheme();
  const text = message || label;

  return (
    <View style={[styles.container, style]} testID={testID}>
      <ActivityIndicator size={size} color={color || colors.primary} />
      {text && <Text style={[styles.label, { color: colors.textSecondary }]}>{text}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    marginTop: 12,
    fontSize: 14,
    fontWeight: '500',
  },
});
