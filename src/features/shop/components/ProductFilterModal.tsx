import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BottomSheet } from '../../../components/ui/BottomSheet';
import { Button } from '../../../components/ui/Button';
import { ProductFilterParams } from '../../../mocks/handlers/shopApiHandler';
import { PRODUCT_CATEGORIES, AYURVEDIC_BRANDS } from '../../../mocks/datasets/ayurvedicData';
import { useTheme } from '../../../core/theme';

export interface ProductFilterModalProps {
  visible: boolean;
  onClose: () => void;
  filters: ProductFilterParams;
  onApply: (newFilters: Partial<ProductFilterParams>) => void;
  onReset: () => void;
}

interface PriceOption {
  label: string;
  min?: number;
  max?: number;
}

const PRICE_OPTIONS: PriceOption[] = [
  { label: 'All Prices' },
  { label: 'Under ₹300', max: 300 },
  { label: '₹300 - ₹700', min: 300, max: 700 },
  { label: '₹700 - ₹1,500', min: 700, max: 1500 },
  { label: 'Above ₹1,500', min: 1500 },
];

const RATING_OPTIONS = [
  { label: 'Any Rating', value: undefined },
  { label: '4.0+ Stars', value: 4.0 },
  { label: '4.5+ Stars', value: 4.5 },
  { label: '4.8+ Stars', value: 4.8 },
];

const DISCOUNT_OPTIONS = [
  { label: 'Any Discount', value: undefined },
  { label: '10% or more', value: 10 },
  { label: '20% or more', value: 20 },
  { label: '30% or more', value: 30 },
];

export const ProductFilterModal: React.FC<ProductFilterModalProps> = ({
  visible,
  onClose,
  filters,
  onApply,
  onReset,
}) => {
  const { colors, borderRadius } = useTheme();

  const [category, setCategory] = useState<string | undefined>(filters.category);
  const [brand, setBrand] = useState<string | undefined>(filters.brand);
  const [minPrice, setMinPrice] = useState<number | undefined>(filters.minPrice);
  const [maxPrice, setMaxPrice] = useState<number | undefined>(filters.maxPrice);
  const [minRating, setMinRating] = useState<number | undefined>(filters.minRating);
  const [minDiscount, setMinDiscount] = useState<number | undefined>(filters.minDiscount);
  const [inStockOnly, setInStockOnly] = useState<boolean>(filters.inStockOnly || false);

  useEffect(() => {
    setCategory(filters.category);
    setBrand(filters.brand);
    setMinPrice(filters.minPrice);
    setMaxPrice(filters.maxPrice);
    setMinRating(filters.minRating);
    setMinDiscount(filters.minDiscount);
    setInStockOnly(filters.inStockOnly || false);
  }, [filters, visible]);

  const handleApply = () => {
    onApply({
      category,
      brand,
      minPrice,
      maxPrice,
      minRating,
      minDiscount,
      inStockOnly,
    });
    onClose();
  };

  const handleReset = () => {
    setCategory(undefined);
    setBrand(undefined);
    setMinPrice(undefined);
    setMaxPrice(undefined);
    setMinRating(undefined);
    setMinDiscount(undefined);
    setInStockOnly(false);
    onReset();
    onClose();
  };

  return (
    <BottomSheet visible={visible} onClose={onClose} title="Filter Products">
      <ScrollView showsVerticalScrollIndicator={false} style={styles.container}>
        {/* In Stock Only Switch */}
        <View style={[styles.switchRow, { borderBottomColor: colors.borderSubtle }]}>
          <View style={styles.switchLabelCol}>
            <Text style={[styles.switchTitle, { color: colors.text }]}>In-Stock Items Only</Text>
            <Text style={[styles.switchSub, { color: colors.textMuted }]}>
              Hide out-of-stock remedies
            </Text>
          </View>
          <Switch
            value={inStockOnly}
            onValueChange={setInStockOnly}
            trackColor={{ false: colors.surfaceMuted, true: colors.primaryLight }}
            thumbColor={inStockOnly ? colors.primary : '#FFFFFF'}
          />
        </View>

        {/* Categories */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Ayurvedic Category</Text>
          <View style={styles.chipRow}>
            <TouchableOpacity
              style={[
                styles.chip,
                {
                  backgroundColor: !category ? colors.primary : colors.surfaceMuted,
                  borderRadius: borderRadius.full,
                },
              ]}
              onPress={() => setCategory(undefined)}
            >
              <Text
                style={[
                  styles.chipText,
                  { color: !category ? '#FFFFFF' : colors.textSecondary },
                ]}
              >
                All Categories
              </Text>
            </TouchableOpacity>
            {PRODUCT_CATEGORIES.map((cat) => {
              const isSelected = category === cat;
              return (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: isSelected ? colors.primary : colors.surfaceMuted,
                      borderRadius: borderRadius.full,
                    },
                  ]}
                  onPress={() => setCategory(isSelected ? undefined : cat)}
                >
                  <Text
                    style={[
                      styles.chipText,
                      { color: isSelected ? '#FFFFFF' : colors.textSecondary },
                    ]}
                  >
                    {cat}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Brands */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Ayurvedic Brand</Text>
          <View style={styles.chipRow}>
            <TouchableOpacity
              style={[
                styles.chip,
                {
                  backgroundColor: !brand ? colors.primary : colors.surfaceMuted,
                  borderRadius: borderRadius.full,
                },
              ]}
              onPress={() => setBrand(undefined)}
            >
              <Text
                style={[
                  styles.chipText,
                  { color: !brand ? '#FFFFFF' : colors.textSecondary },
                ]}
              >
                All Brands
              </Text>
            </TouchableOpacity>
            {AYURVEDIC_BRANDS.map((b) => {
              const isSelected = brand === b;
              return (
                <TouchableOpacity
                  key={b}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: isSelected ? colors.primary : colors.surfaceMuted,
                      borderRadius: borderRadius.full,
                    },
                  ]}
                  onPress={() => setBrand(isSelected ? undefined : b)}
                >
                  <Text
                    style={[
                      styles.chipText,
                      { color: isSelected ? '#FFFFFF' : colors.textSecondary },
                    ]}
                  >
                    {b}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Price Range */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Price Range</Text>
          <View style={styles.chipRow}>
            {PRICE_OPTIONS.map((opt, idx) => {
              const isSelected = minPrice === opt.min && maxPrice === opt.max;
              return (
                <TouchableOpacity
                  key={idx}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: isSelected ? colors.primary : colors.surfaceMuted,
                      borderRadius: borderRadius.full,
                    },
                  ]}
                  onPress={() => {
                    setMinPrice(opt.min);
                    setMaxPrice(opt.max);
                  }}
                >
                  <Text
                    style={[
                      styles.chipText,
                      { color: isSelected ? '#FFFFFF' : colors.textSecondary },
                    ]}
                  >
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Minimum Rating */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Minimum Rating</Text>
          <View style={styles.chipRow}>
            {RATING_OPTIONS.map((opt, idx) => {
              const isSelected = minRating === opt.value;
              return (
                <TouchableOpacity
                  key={idx}
                  style={[
                    styles.chip,
                    styles.ratingChip,
                    {
                      backgroundColor: isSelected ? colors.primary : colors.surfaceMuted,
                      borderRadius: borderRadius.full,
                    },
                  ]}
                  onPress={() => setMinRating(opt.value)}
                >
                  {opt.value && (
                    <Ionicons
                      name="star"
                      size={14}
                      color={isSelected ? '#FDE047' : '#F59E0B'}
                      style={styles.starIcon}
                    />
                  )}
                  <Text
                    style={[
                      styles.chipText,
                      { color: isSelected ? '#FFFFFF' : colors.textSecondary },
                    ]}
                  >
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Minimum Discount */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Discount</Text>
          <View style={styles.chipRow}>
            {DISCOUNT_OPTIONS.map((opt, idx) => {
              const isSelected = minDiscount === opt.value;
              return (
                <TouchableOpacity
                  key={idx}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: isSelected ? colors.primary : colors.surfaceMuted,
                      borderRadius: borderRadius.full,
                    },
                  ]}
                  onPress={() => setMinDiscount(opt.value)}
                >
                  <Text
                    style={[
                      styles.chipText,
                      { color: isSelected ? '#FFFFFF' : colors.textSecondary },
                    ]}
                  >
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionRow}>
          <Button
            title="Reset All"
            variant="outline"
            onPress={handleReset}
            style={styles.actionBtn}
          />
          <Button
            title="Apply Filters"
            variant="primary"
            onPress={handleApply}
            style={styles.actionBtn}
          />
        </View>
      </ScrollView>
    </BottomSheet>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingBottom: 24,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  switchLabelCol: {
    flex: 1,
  },
  switchTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  switchSub: {
    fontSize: 12,
    marginTop: 2,
  },
  section: {
    marginTop: 18,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 10,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  ratingChip: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  starIcon: {
    marginRight: 4,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  actionRow: {
    flexDirection: 'row',
    marginTop: 26,
    marginBottom: 20,
    gap: 12,
  },
  actionBtn: {
    flex: 1,
  },
});
