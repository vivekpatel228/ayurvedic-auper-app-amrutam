import React from 'react';
import {
  View,
  TextInput,
  Text,
  StyleSheet,
  TouchableOpacity,
  ViewStyle,
  TextStyle,
  TextInputProps,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../core/theme';

export interface InputProps extends Omit<TextInputProps, 'style'> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  onClear?: () => void;
  showClearButton?: boolean;
  containerStyle?: ViewStyle;
  style?: ViewStyle;
  inputStyle?: TextStyle;
  testID?: string;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  helperText,
  leftIcon,
  rightIcon,
  value,
  onChangeText,
  onClear,
  showClearButton = false,
  containerStyle,
  style,
  inputStyle,
  testID,
  ...restProps
}) => {
  const { colors, spacing, borderRadius } = useTheme();

  const isError = Boolean(error);

  return (
    <View style={[styles.wrapper, containerStyle, style]} testID={testID}>
      {label && <Text style={[styles.label, { color: colors.text }]}>{label}</Text>}

      <View
        style={[
          styles.inputContainer,
          {
            backgroundColor: colors.surface,
            borderColor: isError ? colors.error : colors.border,
            borderRadius: borderRadius.md,
            paddingHorizontal: spacing.md,
          },
        ]}
      >
        {leftIcon && <View style={styles.iconWrapper}>{leftIcon}</View>}

        <TextInput
          style={[
            styles.input,
            {
              color: colors.text,
              fontSize: 15,
            },
            inputStyle,
          ]}
          placeholderTextColor={colors.textMuted}
          value={value}
          onChangeText={onChangeText}
          accessibilityRole="none"
          testID={testID}
          {...restProps}
        />

        {showClearButton && Boolean(value) && (
          <TouchableOpacity
            onPress={onClear}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            accessibilityRole="button"
            accessibilityLabel="Clear input text"
            style={styles.iconWrapper}
          >
            <Ionicons name="close-circle" size={18} color={colors.textMuted} />
          </TouchableOpacity>
        )}

        {rightIcon && <View style={styles.iconWrapper}>{rightIcon}</View>}
      </View>

      {error ? (
        <View style={styles.helperContainer}>
          <Ionicons name="alert-circle" size={14} color={colors.error} style={styles.helperIcon} />
          <Text style={[styles.errorText, { color: colors.error }]}>{error}</Text>
        </View>
      ) : helperText ? (
        <Text style={[styles.helperText, { color: colors.textMuted }]}>{helperText}</Text>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 12,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 6,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    minHeight: 46,
  },
  input: {
    flex: 1,
    paddingVertical: 10,
  },
  iconWrapper: {
    marginHorizontal: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  helperContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  helperIcon: {
    marginRight: 4,
  },
  errorText: {
    fontSize: 12,
  },
  helperText: {
    fontSize: 12,
    marginTop: 4,
  },
});
