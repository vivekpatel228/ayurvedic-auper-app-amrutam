import React, { useEffect, useRef } from 'react';
import {
  Text,
  StyleSheet,
  Animated,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../core/theme';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastMessage {
  id: string;
  message: string;
  type: ToastType;
  durationMs: number;
}

export interface ToastProps {
  toast: ToastMessage;
  onDismiss: () => void;
}

export const Toast: React.FC<ToastProps> = ({ toast, onDismiss }) => {
  const { shadows, borderRadius } = useTheme();
  const translateY = useRef(new Animated.Value(-100)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Slide in
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: 0,
        duration: 250,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 250,
        useNativeDriver: true,
      }),
    ]).start();

    // Auto dismiss timer
    const timer = setTimeout(() => {
      handleDismiss();
    }, toast.durationMs);

    return () => clearTimeout(timer);
  }, [toast]);

  const handleDismiss = () => {
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: -100,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => onDismiss());
  };

  const getToastConfig = (): { bg: string; iconName: keyof typeof Ionicons.glyphMap; iconColor: string } => {
    switch (toast.type) {
      case 'success':
        return {
          bg: '#143628',
          iconName: 'checkmark-circle',
          iconColor: '#34D399',
        };
      case 'error':
        return {
          bg: '#4A1515',
          iconName: 'alert-circle',
          iconColor: '#F87171',
        };
      case 'warning':
        return {
          bg: '#452A0A',
          iconName: 'warning',
          iconColor: '#FBBF24',
        };
      case 'info':
      default:
        return {
          bg: '#1E293B',
          iconName: 'information-circle',
          iconColor: '#38BDF8',
        };
    }
  };

  const { bg, iconName, iconColor } = getToastConfig();

  return (
    <SafeAreaView edges={['top']} pointerEvents="box-none" style={styles.safeArea}>
      <Animated.View
        style={[
          styles.container,
          {
            backgroundColor: bg,
            borderRadius: borderRadius.md,
            transform: [{ translateY }],
            opacity,
          },
          shadows.floating,
        ]}
        accessibilityRole="alert"
        accessibilityLiveRegion="polite"
      >
        <Ionicons name={iconName} size={22} color={iconColor} style={styles.icon} />
        <Text style={styles.message} numberOfLines={2}>
          {toast.message}
        </Text>
        <TouchableOpacity
          onPress={handleDismiss}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityRole="button"
          accessibilityLabel="Dismiss notification"
          style={styles.closeBtn}
        >
          <Ionicons name="close" size={18} color="#94A3B8" />
        </TouchableOpacity>
      </Animated.View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    position: 'absolute',
    top: 10,
    left: 16,
    right: 16,
    zIndex: 99999,
    alignItems: 'center',
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    width: '100%',
    maxWidth: 500,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  icon: {
    marginRight: 10,
  },
  message: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 18,
  },
  closeBtn: {
    marginLeft: 8,
  },
});
