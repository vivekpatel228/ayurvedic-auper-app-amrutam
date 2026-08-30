import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { useTheme } from '../../core/theme';

export interface DividerProps {
  style?: ViewStyle;
  orientation?: 'horizontal' | 'vertical';
  spacing?: number;
}

export const Divider: React.FC<DividerProps> = ({
  style,
  orientation = 'horizontal',
  spacing = 8,
}) => {
  const { colors } = useTheme();

  if (orientation === 'vertical') {
    return (
      <View
        style={[
          styles.vertical,
          {
            backgroundColor: colors.divider,
            marginHorizontal: spacing,
          },
          style,
        ]}
      />
    );
  }

  return (
    <View
      style={[
        styles.horizontal,
        {
          backgroundColor: colors.divider,
          marginVertical: spacing,
        },
        style,
      ]}
    />
  );
};

const styles = StyleSheet.create({
  horizontal: {
    height: StyleSheet.hairlineWidth || 1,
    width: '100%',
  },
  vertical: {
    width: StyleSheet.hairlineWidth || 1,
    height: '100%',
  },
});
