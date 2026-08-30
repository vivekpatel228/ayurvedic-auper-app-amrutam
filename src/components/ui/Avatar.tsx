import React, { useState } from 'react';
import { View, Text, Image, StyleSheet, ViewStyle } from 'react-native';
import { useTheme } from '../../core/theme';

export interface AvatarProps {
  uri?: string;
  name?: string;
  size?: number;
  style?: ViewStyle;
}

export const Avatar: React.FC<AvatarProps> = ({ uri, name = 'User', size = 48, style }) => {
  const { colors } = useTheme();
  const [hasError, setHasError] = useState(false);

  const getInitials = (text: string) => {
    const parts = text.trim().split(' ').filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return (parts[0]?.[0] || 'A').toUpperCase();
  };

  const containerStyle = {
    width: size,
    height: size,
    borderRadius: size / 2,
  };

  if (uri && !hasError) {
    return (
      <View style={[styles.container, containerStyle, style]}>
        <Image
          source={{ uri }}
          style={[styles.image, containerStyle]}
          onError={() => setHasError(true)}
          accessibilityRole="image"
          accessibilityLabel={`${name} avatar`}
        />
      </View>
    );
  }

  return (
    <View
      style={[
        styles.container,
        containerStyle,
        { backgroundColor: colors.primaryMuted },
        style,
      ]}
      accessibilityRole="image"
      accessibilityLabel={`${name} avatar`}
    >
      <Text style={[styles.initials, { color: colors.primary, fontSize: size * 0.4 }]}>
        {getInitials(name)}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    resizeMode: 'cover',
  },
  initials: {
    fontWeight: '700',
  },
});
