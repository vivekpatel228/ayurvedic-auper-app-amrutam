import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../core/theme';

export interface TagProps {
  label: string;
  selected?: boolean;
  variant?: 'default' | 'primary' | 'outline';
  onPress?: () => void;
  onRemove?: () => void;
  style?: ViewStyle;
}

export const Tag: React.FC<TagProps> = ({
  label,
  selected = false,
  variant = 'default',
  onPress,
  onRemove,
  style,
}) => {
  const { colors, borderRadius } = useTheme();

  const isPrimary = selected || variant === 'primary';
  const isOutline = variant === 'outline';

  return (
    <TouchableOpacity
      style={[
        styles.tag,
        {
          backgroundColor: isPrimary
            ? colors.primary
            : isOutline
            ? 'transparent'
            : colors.surfaceMuted,
          borderColor: isPrimary
            ? colors.primary
            : isOutline
            ? colors.border
            : colors.borderSubtle,
          borderRadius: borderRadius.full,
        },
        style,
      ]}
      onPress={onPress}
      disabled={!onPress && !onRemove}
      activeOpacity={0.8}
      accessibilityRole="checkbox"
      accessibilityState={{ selected }}
      accessibilityLabel={`Filter tag ${label}`}
    >
      <Text
        style={[
          styles.text,
          {
            color: isPrimary ? colors.textInverse : colors.textSecondary,
          },
        ]}
      >
        {label}
      </Text>

      {onRemove && (
        <TouchableOpacity
          onPress={onRemove}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityRole="button"
          accessibilityLabel={`Remove filter ${label}`}
          style={styles.removeIcon}
        >
          <Ionicons
            name="close"
            size={14}
            color={selected ? colors.textInverse : colors.textMuted}
          />
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderWidth: 1,
    marginRight: 8,
    marginBottom: 8,
  },
  text: {
    fontSize: 13,
    fontWeight: '500',
  },
  removeIcon: {
    marginLeft: 6,
  },
});
