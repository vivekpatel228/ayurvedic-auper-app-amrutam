import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BottomSheet } from '../../../components/ui/BottomSheet';
import { ProductSortOption } from '../../../mocks/handlers/shopApiHandler';
import { useTheme } from '../../../core/theme';

export interface ProductSortModalProps {
  visible: boolean;
  onClose: () => void;
  selectedSort: ProductSortOption;
  onSelectSort: (sort: ProductSortOption) => void;
}

const SORT_OPTIONS: { key: ProductSortOption; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { key: 'relevance', label: 'Relevance', icon: 'sparkles-outline' },
  { key: 'price_asc', label: 'Price: Low to High', icon: 'trending-up-outline' },
  { key: 'price_desc', label: 'Price: High to Low', icon: 'trending-down-outline' },
  { key: 'rating_desc', label: 'Customer Rating (Highest First)', icon: 'star-outline' },
  { key: 'discount_desc', label: 'Discount (Highest First)', icon: 'pricetag-outline' },
  { key: 'newest', label: 'New Arrivals', icon: 'flash-outline' },
];

export const ProductSortModal: React.FC<ProductSortModalProps> = ({
  visible,
  onClose,
  selectedSort,
  onSelectSort,
}) => {
  const { colors, borderRadius } = useTheme();

  return (
    <BottomSheet visible={visible} onClose={onClose} title="Sort Products By">
      <View style={styles.container}>
        {SORT_OPTIONS.map((option) => {
          const isSelected = selectedSort === option.key;

          return (
            <TouchableOpacity
              key={option.key}
              style={[
                styles.sortItem,
                {
                  borderBottomColor: colors.borderSubtle,
                  backgroundColor: isSelected ? colors.surfaceMuted : 'transparent',
                  borderRadius: borderRadius.sm,
                },
              ]}
              onPress={() => {
                onSelectSort(option.key);
                onClose();
              }}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
            >
              <View style={styles.leftRow}>
                <Ionicons
                  name={option.icon}
                  size={20}
                  color={isSelected ? colors.primary : colors.textSecondary}
                  style={styles.icon}
                />
                <Text
                  style={[
                    styles.label,
                    {
                      color: isSelected ? colors.primary : colors.text,
                      fontWeight: isSelected ? '700' : '500',
                    },
                  ]}
                >
                  {option.label}
                </Text>
              </View>

              {isSelected && (
                <Ionicons name="checkmark-circle" size={20} color={colors.primary} />
              )}
            </TouchableOpacity>
          );
        })}
      </View>
    </BottomSheet>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 8,
  },
  sortItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
  },
  leftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  icon: {
    marginRight: 12,
  },
  label: {
    fontSize: 14,
  },
});
