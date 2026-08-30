import React, { useEffect, useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  ListRenderItem,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { RootState } from '../../../app/store/rootReducer';
import {
  setDoctorsStart,
  setDoctorsSuccess,
  appendDoctorsSuccess,
  setFetchingMore,
  setDoctorsFailure,
  setFilters,
  resetFilters,
  setSelectedDoctor,
} from '../store/consultationSlice';
import { DoctorApiHandler, DoctorFilterParams } from '../../../mocks/handlers/doctorApiHandler';
import { Doctor } from '../../../mocks/generators/doctorGenerator';
import { useTheme } from '../../../core/theme';
import { useTranslation } from '../../../core/i18n/i18n';
import { useDebounce } from '../../../core/utils/useDebounce';
import { ScreenContainer } from '../../../components/layout/ScreenContainer';
import { Header } from '../../../components/layout/Header';
import { Input } from '../../../components/ui/Input';
import { DoctorCard } from '../components/DoctorCard';
import { DoctorFilterModal } from '../components/DoctorFilterModal';
import { DoctorCardSkeleton } from '../../../components/feedback/SkeletonLoader';
import { EmptyState } from '../../../components/feedback/EmptyState';
import { ErrorState } from '../../../components/feedback/ErrorState';
import { Tag } from '../../../components/ui/Tag';

export interface DoctorListScreenProps {
  navigation: any;
}

export const DoctorListScreen: React.FC<DoctorListScreenProps> = ({ navigation }) => {
  const dispatch = useDispatch();
  const { colors, spacing } = useTheme();
  const { t } = useTranslation();

  const { doctors, total, hasMore, isLoading, isFetchingMore, error, filters } =
    useSelector((state: RootState) => state.consultation);

  const [searchInput, setSearchInput] = useState(filters.searchQuery || '');
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const debouncedSearch = useDebounce(searchInput, 300);

  // Sync debounced search to redux filters
  useEffect(() => {
    if (debouncedSearch !== (filters.searchQuery || '')) {
      dispatch(setFilters({ searchQuery: debouncedSearch }));
    }
  }, [debouncedSearch, dispatch, filters.searchQuery]);

  // Fetch initial page
  const fetchDoctors = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        dispatch(setDoctorsStart());
      }

      try {
        const result = await DoctorApiHandler.getDoctors({
          ...filters,
          page: 1,
          limit: 20,
        });

        dispatch(
          setDoctorsSuccess({
            items: result.items,
            total: result.total,
            page: 1,
            hasMore: result.hasMore,
          })
        );
      } catch (err) {
        dispatch(setDoctorsFailure((err as Error).message));
      } finally {
        setRefreshing(false);
      }
    },
    [dispatch, filters]
  );

  useEffect(() => {
    fetchDoctors();
  }, [fetchDoctors]);

  // Fetch next page for infinite virtualization
  const handleLoadMore = async () => {
    if (isLoading || isFetchingMore || !hasMore) return;

    dispatch(setFetchingMore(true));
    try {
      const nextPage = Math.floor(doctors.length / 20) + 1;
      const result = await DoctorApiHandler.getDoctors({
        ...filters,
        page: nextPage,
        limit: 20,
      });

      dispatch(
        appendDoctorsSuccess({
          items: result.items,
          total: result.total,
          page: nextPage,
          hasMore: result.hasMore,
        })
      );
    } catch (err) {
      dispatch(setFetchingMore(false));
    }
  };

  const handleDoctorPress = (doctor: Doctor) => {
    dispatch(setSelectedDoctor(doctor));
    navigation.navigate('DoctorDetail', { doctorId: doctor.id });
  };

  const handleBookPress = (doctor: Doctor) => {
    dispatch(setSelectedDoctor(doctor));
    navigation.navigate('DoctorDetail', { doctorId: doctor.id, autoOpenSlots: true });
  };

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.specialization) count++;
    if (filters.minExperience) count++;
    if (filters.minRating) count++;
    if (filters.maxFee) count++;
    if (filters.gender) count++;
    if (filters.language) count++;
    if (filters.availability) count++;
    return count;
  }, [filters]);

  const renderItem: ListRenderItem<Doctor> = useCallback(
    ({ item }) => (
      <DoctorCard
        doctor={item}
        onPress={handleDoctorPress}
        onBookPress={handleBookPress}
      />
    ),
    [handleDoctorPress, handleBookPress]
  );

  const keyExtractor = useCallback((item: Doctor) => item.id, []);

  return (
    <ScreenContainer testID="doctor-list-screen">
      <Header
        title={t('consult_title')}
        subtitle={`${total.toLocaleString('en-IN')} Verified Ayurvedic Doctors`}
        rightAction={
          <TouchableOpacity
            onPress={() => navigation.navigate('UpcomingConsultations')}
            style={styles.calendarIconBtn}
            accessibilityRole="button"
            accessibilityLabel="View my booked consultations"
          >
            <Ionicons name="calendar" size={22} color={colors.primary} />
          </TouchableOpacity>
        }
      />

      {/* Search and Filter Row */}
      <View style={[styles.searchRow, { paddingHorizontal: spacing.lg, backgroundColor: colors.background }]}>
        <Input
          placeholder={t('consult_searchPlaceholder')}
          value={searchInput}
          onChangeText={setSearchInput}
          onClear={() => setSearchInput('')}
          showClearButton
          leftIcon={<Ionicons name="search" size={20} color={colors.textMuted} />}
          containerStyle={styles.searchInputContainer}
          testID="doctor-search-input"
        />

        <TouchableOpacity
          style={[
            styles.filterBtn,
            {
              backgroundColor: activeFilterCount > 0 ? colors.primary : colors.surface,
              borderColor: activeFilterCount > 0 ? colors.primary : colors.border,
            },
          ]}
          onPress={() => setFilterModalVisible(true)}
          accessibilityRole="button"
          accessibilityLabel={`Filter doctors. ${activeFilterCount} active filters`}
          testID="doctor-filter-button"
        >
          <Ionicons
            name="options-outline"
            size={20}
            color={activeFilterCount > 0 ? colors.textInverse : colors.text}
          />
          {activeFilterCount > 0 && (
            <View style={[styles.filterBadge, { backgroundColor: colors.secondary }]}>
              <Text style={styles.filterBadgeText}>{activeFilterCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* Active Filter Chips */}
      {activeFilterCount > 0 && (
        <View style={styles.activeFiltersRow}>
          {filters.specialization && (
            <Tag
              label={filters.specialization}
              selected
              onRemove={() => dispatch(setFilters({ specialization: undefined }))}
            />
          )}
          {filters.minExperience && (
            <Tag
              label={`${filters.minExperience}+ Yrs`}
              selected
              onRemove={() => dispatch(setFilters({ minExperience: undefined }))}
            />
          )}
          {filters.minRating && (
            <Tag
              label={`${filters.minRating}+ Stars`}
              selected
              onRemove={() => dispatch(setFilters({ minRating: undefined }))}
            />
          )}
          {filters.maxFee && (
            <Tag
              label={`<= ₹${filters.maxFee}`}
              selected
              onRemove={() => dispatch(setFilters({ maxFee: undefined }))}
            />
          )}
          {filters.availability && (
            <Tag
              label={filters.availability}
              selected
              onRemove={() => dispatch(setFilters({ availability: undefined }))}
            />
          )}
        </View>
      )}

      {/* Content List */}
      {isLoading && !refreshing ? (
        <View style={styles.skeletonContainer}>
          <DoctorCardSkeleton />
          <DoctorCardSkeleton />
          <DoctorCardSkeleton />
          <DoctorCardSkeleton />
        </View>
      ) : error ? (
        <ErrorState
          title="Error Loading Doctors"
          message={error}
          onRetry={() => fetchDoctors()}
        />
      ) : doctors.length === 0 ? (
        <EmptyState
          title={t('common_empty')}
          description="No doctors match your active search or filter criteria. Try resetting filters."
          actionTitle="Reset All Filters"
          onAction={() => {
            setSearchInput('');
            dispatch(resetFilters());
          }}
        />
      ) : (
        <FlatList
          data={doctors}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          initialNumToRender={8}
          maxToRenderPerBatch={10}
          windowSize={5}
          removeClippedSubviews
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.4}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => fetchDoctors(true)}
              colors={[colors.primary]}
              tintColor={colors.primary}
            />
          }
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListFooterComponent={
            isFetchingMore ? (
              <View style={styles.footerLoader}>
                <DoctorCardSkeleton />
              </View>
            ) : null
          }
        />
      )}

      {/* Filter Bottom Sheet */}
      <DoctorFilterModal
        visible={filterModalVisible}
        onClose={() => setFilterModalVisible(false)}
        filters={filters}
        onApply={(newFilters: Partial<DoctorFilterParams>) => dispatch(setFilters(newFilters))}
        onReset={() => dispatch(resetFilters())}
      />
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  calendarIconBtn: {
    padding: 6,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 12,
    paddingBottom: 4,
  },
  searchInputContainer: {
    flex: 1,
    marginBottom: 0,
    marginRight: 10,
  },
  filterBtn: {
    width: 46,
    height: 46,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  filterBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
  activeFiltersRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  listContent: {
    paddingTop: 8,
    paddingBottom: 24,
  },
  skeletonContainer: {
    paddingTop: 8,
  },
  footerLoader: {
    paddingVertical: 12,
  },
});
