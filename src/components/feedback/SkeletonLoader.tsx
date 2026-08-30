import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet, ViewStyle } from 'react-native';
import { useTheme } from '../../core/theme';

export interface SkeletonProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  width = '100%',
  height = 20,
  borderRadius: radius,
  style,
}) => {
  const { colors, borderRadius } = useTheme();
  const opacity = useRef(new Animated.Value(0.35)).current;

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.85,
          duration: 700,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.35,
          duration: 700,
          useNativeDriver: true,
        }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[
        {
          width: width as any,
          height,
          borderRadius: radius ?? borderRadius.sm,
          backgroundColor: colors.borderSubtle,
          opacity,
        },
        style,
      ]}
    />
  );
};

export const DoctorCardSkeleton: React.FC = () => {
  const { colors, borderRadius, spacing } = useTheme();
  return (
    <View
      style={[
        styles.cardContainer,
        {
          backgroundColor: colors.card,
          borderRadius: borderRadius.md,
          padding: spacing.md,
          borderColor: colors.borderSubtle,
        },
      ]}
    >
      <View style={styles.row}>
        <Skeleton width={64} height={64} borderRadius={32} />
        <View style={styles.flex1}>
          <Skeleton width="70%" height={18} style={styles.mb8} />
          <Skeleton width="45%" height={14} style={styles.mb8} />
          <Skeleton width="30%" height={12} />
        </View>
      </View>
      <View style={styles.divider} />
      <View style={styles.rowBetween}>
        <Skeleton width="35%" height={16} />
        <Skeleton width="30%" height={32} borderRadius={8} />
      </View>
    </View>
  );
};

export const ProductCardSkeleton: React.FC = () => {
  const { colors, borderRadius, spacing } = useTheme();
  return (
    <View
      style={[
        styles.productCard,
        {
          backgroundColor: colors.card,
          borderRadius: borderRadius.md,
          padding: spacing.sm,
        },
      ]}
    >
      <Skeleton width="100%" height={120} borderRadius={borderRadius.sm} style={styles.mb8} />
      <Skeleton width="40%" height={12} style={styles.mb6} />
      <Skeleton width="85%" height={14} style={styles.mb6} />
      <Skeleton width="50%" height={16} style={styles.mb8} />
      <Skeleton width="100%" height={32} borderRadius={6} />
    </View>
  );
};

export const TimelineItemSkeleton: React.FC = () => {
  const { colors, borderRadius, spacing } = useTheme();
  return (
    <View
      style={[
        styles.timelineCard,
        {
          backgroundColor: colors.card,
          borderRadius: borderRadius.md,
          padding: spacing.md,
        },
      ]}
    >
      <View style={styles.rowBetween}>
        <Skeleton width="25%" height={14} />
        <Skeleton width="20%" height={12} />
      </View>
      <Skeleton width="75%" height={18} style={styles.mv8} />
      <Skeleton width="40%" height={14} style={styles.mb8} />
      <Skeleton width="100%" height={36} borderRadius={6} />
    </View>
  );
};

export const SkeletonGrid: React.FC<{ count?: number }> = ({ count = 4 }) => {
  return (
    <View style={styles.gridContainer}>
      {Array.from({ length: count }).map((_, i) => (
        <View key={i} style={styles.gridCol}>
          <ProductCardSkeleton />
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    marginHorizontal: 16,
    marginBottom: 12,
    borderWidth: 1,
  },
  productCard: {
    flex: 1,
    margin: 6,
  },
  timelineCard: {
    marginHorizontal: 16,
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  flex1: {
    flex: 1,
    marginLeft: 12,
  },
  divider: {
    height: 1,
    backgroundColor: '#EBE5DC',
    marginVertical: 12,
  },
  mb6: {
    marginBottom: 6,
  },
  mb8: {
    marginBottom: 8,
  },
  mv8: {
    marginVertical: 8,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6,
  },
  gridCol: {
    width: '50%',
  },
});
