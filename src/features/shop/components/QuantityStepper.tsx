import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../../core/theme';

export interface QuantityStepperProps {
  quantity: number;
  maxStock: number;
  minQuantity?: number;
  onIncrement: () => void;
  onDecrement: () => void;
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
  style?: ViewStyle;
}

export const QuantityStepper: React.FC<QuantityStepperProps> = ({
  quantity,
  maxStock,
  minQuantity = 1,
  onIncrement,
  onDecrement,
  disabled = false,
  size = 'md',
  style,
}) => {
  const { colors, borderRadius } = useTheme();

  const isSmall = size === 'sm';
  const buttonWidth = isSmall ? 28 : 36;
  const containerHeight = isSmall ? 30 : 42;
  const iconSize = isSmall ? 14 : 16;
  const fontSize = isSmall ? 13 : 15;

  const canDecrement = quantity > minQuantity && !disabled;
  const canIncrement = quantity < maxStock && !disabled;

  return (
    <View
      style={[
        styles.container,
        {
          height: containerHeight,
          borderColor: colors.borderSubtle,
          borderRadius: borderRadius.md,
          backgroundColor: colors.surfaceMuted,
        },
        style,
      ]}
    >
      <TouchableOpacity
        onPress={onDecrement}
        disabled={!canDecrement}
        style={[
          styles.button,
          { width: buttonWidth, height: '100%' },
          !canDecrement && styles.buttonDisabled,
        ]}
        hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
        accessibilityRole="button"
        accessibilityLabel="Decrease quantity"
      >
        <Ionicons
          name="remove"
          size={iconSize}
          color={canDecrement ? colors.text : colors.textMuted}
        />
      </TouchableOpacity>

      <View style={styles.quantityWrapper}>
        <Text style={[styles.quantityText, { color: colors.text, fontSize }]}>
          {quantity}
        </Text>
      </View>

      <TouchableOpacity
        onPress={onIncrement}
        disabled={!canIncrement}
        style={[
          styles.button,
          { width: buttonWidth, height: '100%' },
          !canIncrement && styles.buttonDisabled,
        ]}
        hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
        accessibilityRole="button"
        accessibilityLabel="Increase quantity"
      >
        <Ionicons
          name="add"
          size={iconSize}
          color={canIncrement ? colors.primary : colors.textMuted}
        />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    alignSelf: 'flex-start',
    overflow: 'hidden',
  },
  button: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonDisabled: {
    opacity: 0.35,
  },
  quantityWrapper: {
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 32,
  },
  quantityText: {
    fontWeight: '700',
  },
});
