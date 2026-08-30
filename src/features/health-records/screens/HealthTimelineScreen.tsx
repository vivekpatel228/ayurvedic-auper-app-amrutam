import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { RootState } from '../../../app/store/rootReducer';
import {
  setRecordsStart,
  setRecordsSuccess,
  appendRecordsSuccess,
  setFetchingMoreRecords,
  setRecordsFailure,
  setRecordFilters,
  resetRecordFilters,
} from '../store/healthRecordsSlice';
import { HealthRecordApiHandler } from '../../../mocks/handlers/healthRecordApiHandler';
import { HealthRecord, RecordAttachment, HealthRecordType } from '../../../mocks/generators/healthRecordGenerator';
import { HEALTH_RECORD_TYPES } from '../../../mocks/datasets/ayurvedicData';
import { useTheme } from '../../../core/theme';
import { useTranslation } from '../../../core/i18n/i18n';
import { useDebounce } from '../../../core/utils/useDebounce';
import { ScreenContainer } from '../../../components/layout/ScreenContainer';
import { Header } from '../../../components/layout/Header';
import { Input } from '../../../components/ui/Input';
import { TimelineItemSkeleton } from '../../../components/feedback/SkeletonLoader';
import { EmptyState } from '../../../components/feedback/EmptyState';
import { ErrorState } from '../../../components/feedback/ErrorState';
import { LoadingIndicator } from '../../../components/feedback/LoadingIndicator';
import { HealthRecordCard } from '../components/HealthRecordCard';
import { RecordFilterModal } from '../components/RecordFilterModal';
import { RecordSortModal } from '../components/RecordSortModal';
import { AttachmentViewerModal } from '../components/AttachmentViewerModal';
import { VitalsSummaryCard } from '../components/VitalsSummaryCard';
import { AddRecordModal } from '../components/AddRecordModal';

export const HealthTimelineScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const dispatch = useDispatch();
  const { colors, borderRadius } = useTheme();
  const { t } = useTranslation();

  const { records, page, total, hasMore, isLoading, isFetchingMore, error, filters } =
    useSelector((state: RootState) => state.healthRecords);

  const [searchInput, setSearchInput] = useState(filters.searchQuery || '');
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [sortModalVisible, setSortModalVisible] = useState(false);
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [activeAttachment, setActiveAttachment] = useState<RecordAttachment | null>(null);

  const debouncedSearch = useDebounce(searchInput, 300);

  useEffect(() => {
    if (debouncedSearch !== (filters.searchQuery || '')) {
      dispatch(setRecordFilters({ searchQuery: debouncedSearch }));
    }
  }, [debouncedSearch, dispatch, filters.searchQuery]);

  const fetchRecords = useCallback(
    async (pageToFetch = 1, isAppend = false) => {
      if (isAppend) {
        dispatch(setFetchingMoreRecords(true));
      } else {
        dispatch(setRecordsStart());
      }

      try {
        const result = await HealthRecordApiHandler.getHealthRecords({
          ...filters,
          page: pageToFetch,
          limit: 20,
        });

        if (isAppend) {
          dispatch(
            appendRecordsSuccess({
              items: result.items,
              total: result.total,
              page: result.page,
              hasMore: result.hasMore,
            })
          );
        } else {
          dispatch(
            setRecordsSuccess({
              items: result.items,
              total: result.total,
              page: result.page,
              hasMore: result.hasMore,
            })
          );
        }
      } catch (err) {
        dispatch(setRecordsFailure((err as Error).message));
      }
    },
    [dispatch, filters]
  );

  useEffect(() => {
    fetchRecords(1, false);
  }, [fetchRecords]);

  const handleLoadMore = () => {
    if (!isLoading && !isFetchingMore && hasMore) {
      fetchRecords(page + 1, true);
    }
  };

  const handleTypeSelect = (type?: HealthRecordType) => {
    dispatch(setRecordFilters({ type: filters.type === type ? undefined : type }));
  };

  const handleOpenAttachment = (record: HealthRecord) => {
    if (record.attachments.length > 0) {
      setActiveAttachment(record.attachments[0]);
    }
  };

  const handleAddNewRecord = async (newRecord: HealthRecord) => {
    await HealthRecordApiHandler.addUserRecord(newRecord);
    dispatch(
      setRecordsSuccess({
        items: [newRecord, ...records],
        total: total + 1,
        page: 1,
        hasMore,
      })
    );
  };

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.type) count++;
    if (filters.tag) count++;
    return count;
  }, [filters]);

  const renderTimelineItem = ({ item }: { item: HealthRecord }) => (
    <HealthRecordCard
      record={item}
      onPress={(rec) => navigation.navigate('RecordDetail', { record: rec })}
      onViewAttachment={handleOpenAttachment}
    />
  );

  const renderListHeader = () => (
    <View style={styles.listHeader}>
      <VitalsSummaryCard
        bloodPressure="120/80 mmHg"
        pulseRate="72 bpm"
        weightKg={68.5}
        dosha="Pitta-Vata"
        style={styles.vitalsCard}
      />

      {!isLoading && (
        <View style={styles.resultsHeader}>
          <Text style={[styles.resultsCount, { color: colors.textMuted }]}>
            {total.toLocaleString()} Verified Clinical Records
          </Text>
        </View>
      )}
    </View>
  );

  return (
    <ScreenContainer testID="health-timeline-screen">
      <Header
        title={t('records_title')}
        showBack={false}
        rightIcon={
          <TouchableOpacity
            onPress={() => setAddModalVisible(true)}
            style={styles.addHeaderBtn}
            accessibilityRole="button"
            accessibilityLabel="Add health record"
          >
            <Ionicons name="add-circle" size={26} color={colors.primary} />
          </TouchableOpacity>
        }
      />

      {/* Search, Filter, and Sort Header */}
      <View style={styles.searchContainer}>
        <Input
          placeholder={t('records_searchPlaceholder')}
          value={searchInput}
          onChangeText={setSearchInput}
          leftIcon={<Ionicons name="search-outline" size={18} color={colors.textMuted} />}
          rightIcon={
            searchInput.length > 0 ? (
              <TouchableOpacity onPress={() => setSearchInput('')}>
                <Ionicons name="close-circle" size={18} color={colors.textMuted} />
              </TouchableOpacity>
            ) : undefined
          }
          containerStyle={styles.searchInputContainer}
          testID="record-search-input"
        />

        <TouchableOpacity
          style={[
            styles.actionBtn,
            {
              backgroundColor: colors.card,
              borderColor: activeFilterCount > 0 ? colors.primary : colors.borderSubtle,
              borderRadius: borderRadius.md,
            },
          ]}
          onPress={() => setFilterModalVisible(true)}
          accessibilityRole="button"
          accessibilityLabel="Open record filters"
        >
          <Ionicons
            name="options-outline"
            size={17}
            color={activeFilterCount > 0 ? colors.primary : colors.text}
          />
          <Text
            style={[
              styles.actionBtnText,
              { color: activeFilterCount > 0 ? colors.primary : colors.text },
            ]}
          >
            Filter{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.actionBtn,
            {
              backgroundColor: colors.card,
              borderColor: filters.sortBy && filters.sortBy !== 'date_desc' ? colors.primary : colors.borderSubtle,
              borderRadius: borderRadius.md,
            },
          ]}
          onPress={() => setSortModalVisible(true)}
          accessibilityRole="button"
          accessibilityLabel="Open record sorting"
        >
          <Ionicons
            name="swap-vertical-outline"
            size={17}
            color={filters.sortBy && filters.sortBy !== 'date_desc' ? colors.primary : colors.text}
          />
          <Text
            style={[
              styles.actionBtnText,
              { color: filters.sortBy && filters.sortBy !== 'date_desc' ? colors.primary : colors.text },
            ]}
          >
            Sort
          </Text>
        </TouchableOpacity>
      </View>

      {/* Category Filter Pills */}
      <View style={[styles.typePillsContainer, { borderBottomColor: colors.borderSubtle }]}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pillsScroll}>
          <TouchableOpacity
            style={[
              styles.typePill,
              {
                backgroundColor: !filters.type ? colors.primary : colors.surfaceMuted,
                borderRadius: borderRadius.full,
              },
            ]}
            onPress={() => handleTypeSelect(undefined)}
          >
            <Text style={[styles.pillText, { color: !filters.type ? '#FFFFFF' : colors.textSecondary }]}>
              All Records
            </Text>
          </TouchableOpacity>

          {HEALTH_RECORD_TYPES.map((type) => {
            const isSelected = filters.type === type;
            return (
              <TouchableOpacity
                key={type}
                style={[
                  styles.typePill,
                  {
                    backgroundColor: isSelected ? colors.primary : colors.surfaceMuted,
                    borderRadius: borderRadius.full,
                  },
                ]}
                onPress={() => handleTypeSelect(type)}
              >
                <Text
                  style={[
                    styles.pillText,
                    { color: isSelected ? '#FFFFFF' : colors.textSecondary },
                  ]}
                >
                  {type}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Timeline Feed */}
      {isLoading ? (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.listContent}>
          <VitalsSummaryCard
            bloodPressure="120/80 mmHg"
            pulseRate="72 bpm"
            weightKg={68.5}
            dosha="Pitta-Vata"
            style={styles.vitalsCard}
          />
          <View style={styles.loadingContainer}>
            <TimelineItemSkeleton />
            <TimelineItemSkeleton />
            <TimelineItemSkeleton />
          </View>
        </ScrollView>
      ) : error ? (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.listContent}>
          <VitalsSummaryCard
            bloodPressure="120/80 mmHg"
            pulseRate="72 bpm"
            weightKg={68.5}
            dosha="Pitta-Vata"
            style={styles.vitalsCard}
          />
          <ErrorState message={error} onRetry={() => fetchRecords(1, false)} />
        </ScrollView>
      ) : (
        <FlatList
          data={records}
          keyExtractor={(item) => item.id}
          renderItem={renderTimelineItem}
          ListHeaderComponent={renderListHeader}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.5}
          ListFooterComponent={
            isFetchingMore ? (
              <View style={styles.footerLoader}>
                <LoadingIndicator message="Loading medical timeline..." />
              </View>
            ) : null
          }
          ListEmptyComponent={
            <EmptyState
              icon="document-text-outline"
              title={t('records_emptyTitle')}
              message={t('records_emptyDesc')}
              actionLabel="Reset Filters"
              onAction={() => dispatch(resetRecordFilters())}
            />
          }
        />
      )}

      {/* Filters Modal */}
      <RecordFilterModal
        visible={filterModalVisible}
        onClose={() => setFilterModalVisible(false)}
        filters={filters}
        onApply={(newFilters) => dispatch(setRecordFilters(newFilters))}
        onReset={() => dispatch(resetRecordFilters())}
      />

      {/* Sort Modal */}
      <RecordSortModal
        visible={sortModalVisible}
        onClose={() => setSortModalVisible(false)}
        selectedSort={filters.sortBy || 'date_desc'}
        onSelectSort={(s) => dispatch(setRecordFilters({ sortBy: s }))}
      />

      {/* Attachment Viewer */}
      <AttachmentViewerModal
        visible={!!activeAttachment}
        onClose={() => setActiveAttachment(null)}
        attachment={activeAttachment}
      />

      {/* Add Record Modal */}
      <AddRecordModal
        visible={addModalVisible}
        onClose={() => setAddModalVisible(false)}
        onAddRecord={handleAddNewRecord}
      />
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  addHeaderBtn: {
    padding: 2,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 4,
    gap: 8,
  },
  searchInputContainer: {
    flex: 1,
    marginBottom: 0,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 11,
    height: 46,
    borderWidth: 1,
    gap: 4,
  },
  actionBtnText: {
    fontSize: 12,
    fontWeight: '600',
  },
  typePillsContainer: {
    borderBottomWidth: 1,
    paddingVertical: 8,
    marginBottom: 6,
  },
  pillsScroll: {
    paddingHorizontal: 16,
    gap: 8,
  },
  typePill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  pillText: {
    fontSize: 12,
    fontWeight: '600',
  },
  listHeader: {
    paddingTop: 6,
  },
  vitalsCard: {
    marginHorizontal: 0,
    marginBottom: 12,
  },
  resultsHeader: {
    paddingHorizontal: 0,
    paddingVertical: 4,
    marginBottom: 8,
  },
  resultsCount: {
    fontSize: 12,
    fontWeight: '500',
  },
  loadingContainer: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  footerLoader: {
    paddingVertical: 20,
    alignItems: 'center',
  },
});
