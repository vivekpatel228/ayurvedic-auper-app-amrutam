import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ImageStyle,
  StyleProp,
  ImageResizeMode,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../core/theme';

export interface ProductImageProps {
  uri?: string | null;
  style?: StyleProp<ImageStyle>;
  resizeMode?: ImageResizeMode;
  fallbackText?: string;
  iconSize?: number;
  testID?: string;
}

export const ProductImage: React.FC<ProductImageProps> = ({
  uri,
  style,
  resizeMode = 'cover',
  fallbackText = 'Amrutam Herbals',
  iconSize = 28,
  testID,
}) => {
  const { colors } = useTheme();
  const [hasError, setHasError] = useState(false);

  const cleanUri = typeof uri === 'string' && uri.trim().length > 0 ? uri.trim() : null;

  if (!cleanUri || hasError) {
    return (
      <View
        style={[
          styles.placeholderContainer,
          { backgroundColor: colors.surfaceMuted, borderColor: colors.borderSubtle },
          style as any,
        ]}
        testID={testID || 'product-image-fallback'}
      >
        <View style={[styles.iconCircle, { backgroundColor: colors.surface }]}>
          <Ionicons name="leaf-outline" size={iconSize} color={colors.primary} />
        </View>
        <Text style={[styles.fallbackLabel, { color: colors.textMuted }]} numberOfLines={1}>
          {fallbackText}
        </Text>
      </View>
    );
  }

  return (
    <Image
      source={{ uri: cleanUri }}
      style={style}
      resizeMode={resizeMode}
      onError={() => setHasError(true)}
      testID={testID}
    />
  );
};

const styles = StyleSheet.create({
  placeholderContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: 1,
    padding: 8,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  fallbackLabel: {
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
    letterSpacing: 0.2,
  },
});
