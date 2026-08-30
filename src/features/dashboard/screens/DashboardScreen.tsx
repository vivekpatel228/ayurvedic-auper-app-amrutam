import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
} from 'react-native';
import { useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { RootState } from '../../../app/store/rootReducer';
import { useTheme } from '../../../core/theme';
import { useTranslation } from '../../../core/i18n/i18n';
import { useNetworkStatus } from '../../../core/network/useNetworkStatus';
import { generateProductById, Product } from '../../../mocks/generators/productGenerator';
import { formatDate, formatTime } from '../../../core/utils/dateUtils';
import { formatCurrency } from '../../../core/utils/currencyUtils';
import { ScreenContainer } from '../../../components/layout/ScreenContainer';
import { Avatar } from '../../../components/ui/Avatar';
import { Card } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';

const AYURVEDIC_QUOTES = [
  'Swasthasya swasthya rakshanam, aturasya vikara prashamanam cha. (Protect the health of the healthy and relieve the ailments of the afflicted.)',
  'When diet is wrong, medicine is of no use. When diet is correct, medicine is of no need.',
  'Pure herbs nurtured by nature restore the natural balance of Vata, Pitta, and Kapha.',
];

export const DashboardScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { colors, borderRadius, shadows } = useTheme();
  const { t } = useTranslation();
  const { isOnline } = useNetworkStatus();

  const user = useSelector((state: RootState) => state.auth.user);
  const bookings = useSelector((state: RootState) => state.consultation.bookings);
  const syncQueue = useSelector((state: RootState) => state.sync.queue);
  const cartItemCount = useSelector((state: RootState) =>
    Object.values(state.cart.items).reduce((sum, i) => sum + i.quantity, 0)
  );

  const upcomingBooking = useMemo(
    () => bookings.find((b) => b.status === 'confirmed' || b.status === 'pending_sync'),
    [bookings]
  );

  // Pre-generate 4 featured remedies for home highlights
  const featuredProducts: Product[] = useMemo(
    () => [
      generateProductById(1),
      generateProductById(5),
      generateProductById(12),
      generateProductById(20),
    ],
    []
  );

  const pendingSyncCount = syncQueue.filter((q) => q.status === 'pending' || q.status === 'syncing').length;

  return (
    <ScreenContainer testID="dashboard-screen">
      {/* Top Super App Header */}
      <View
        style={[
          styles.headerBar,
          {
            backgroundColor: colors.surface,
            borderBottomColor: colors.borderSubtle,
          },
        ]}
      >
        <View style={styles.userInfoRow}>
          <Avatar uri={user?.avatar} name={user?.name || 'Vivek Patel'} size={44} />
          <View style={styles.userTextCol}>
            <Text style={[styles.greetingText, { color: colors.secondaryDark }]}>
              {t('home_welcome')}
            </Text>
            <Text style={[styles.userNameText, { color: colors.text }]}>
              {user?.name || 'Vivek Patel'}
            </Text>
          </View>
        </View>

        <View style={styles.headerRightActions}>
          <TouchableOpacity
            style={[styles.headerIconBtn, { backgroundColor: colors.surfaceMuted, borderRadius: borderRadius.full }]}
            onPress={() => navigation.navigate('ShopTab', { screen: 'Cart' })}
            accessibilityRole="button"
            accessibilityLabel="View Cart"
          >
            <Ionicons name="cart-outline" size={20} color={colors.text} />
            {cartItemCount > 0 && (
              <View style={[styles.badgePill, { backgroundColor: colors.primary }]}>
                <Text style={styles.badgePillText}>{cartItemCount}</Text>
              </View>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.headerIconBtn, { backgroundColor: colors.surfaceMuted, borderRadius: borderRadius.full }]}
            onPress={() => navigation.navigate('ProfileTab')}
            accessibilityRole="button"
            accessibilityLabel="Settings and Profile"
          >
            <Ionicons name="settings-outline" size={20} color={colors.text} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Offline Sync Banner if pending mutations */}
        {pendingSyncCount > 0 && (
          <TouchableOpacity
            style={[
              styles.syncNoticeCard,
              {
                backgroundColor: colors.warningLight,
                borderColor: '#F59E0B',
                borderRadius: borderRadius.md,
              },
            ]}
            onPress={() => navigation.navigate('ProfileTab')}
          >
            <Ionicons name="cloud-offline" size={20} color="#D97706" />
            <View style={styles.syncNoticeTextCol}>
              <Text style={styles.syncNoticeTitle}>
                {pendingSyncCount} Action{pendingSyncCount > 1 ? 's' : ''} Queued Offline
              </Text>
              <Text style={styles.syncNoticeSub}>
                {isOnline ? 'Tap to sync immediately with Amrutam servers.' : 'Will sync automatically when connected.'}
              </Text>
            </View>
          </TouchableOpacity>
        )}

        {/* Daily Ayurvedic Shloka / Inspiration */}
        <View
          style={[
            styles.quoteCard,
            {
              backgroundColor: colors.surfaceMuted,
              borderColor: colors.borderSubtle,
              borderRadius: borderRadius.md,
            },
          ]}
        >
          <View style={styles.quoteHeader}>
            <Ionicons name="leaf" size={16} color={colors.primary} />
            <Text style={[styles.quoteLabel, { color: colors.primary }]}>
              Daily Ayurvedic Sutra
            </Text>
          </View>
          <Text style={[styles.quoteText, { color: colors.textSecondary }]}>
            "{AYURVEDIC_QUOTES[0]}"
          </Text>
        </View>

        {/* Quick Actions Grid */}
        {/* Quick Actions Grid (2-column side-by-side) */}
        <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('home_quickActions')}</Text>
        <View style={styles.quickActionGrid}>
          {/* Action 1: Book Doctor */}
          <TouchableOpacity
            style={[
              styles.actionBox,
              {
                backgroundColor: colors.card,
                borderColor: colors.borderSubtle,
                borderRadius: borderRadius.md,
              },
              shadows.subtle,
            ]}
            onPress={() => navigation.navigate('ConsultationTab')}
            activeOpacity={0.85}
          >
            <View style={styles.actionHeaderRow}>
              <View style={[styles.actionIconCircle, { backgroundColor: colors.primaryMuted }]}>
                <Ionicons name="medkit" size={22} color={colors.primary} />
              </View>
              <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
            </View>
            <View style={styles.actionTextContainer}>
              <Text style={[styles.actionTitle, { color: colors.text }]} numberOfLines={1}>
                {t('home_bookDoctor')}
              </Text>
              <Text style={[styles.actionSub, { color: colors.textMuted }]} numberOfLines={1}>
                5,000+ Vaidyas
              </Text>
            </View>
          </TouchableOpacity>

          {/* Action 2: Shop Remedies */}
          <TouchableOpacity
            style={[
              styles.actionBox,
              {
                backgroundColor: colors.card,
                borderColor: colors.borderSubtle,
                borderRadius: borderRadius.md,
              },
              shadows.subtle,
            ]}
            onPress={() => navigation.navigate('ShopTab')}
            activeOpacity={0.85}
          >
            <View style={styles.actionHeaderRow}>
              <View style={[styles.actionIconCircle, { backgroundColor: '#FEF3C7' }]}>
                <Ionicons name="storefront" size={22} color="#D97706" />
              </View>
              <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
            </View>
            <View style={styles.actionTextContainer}>
              <Text style={[styles.actionTitle, { color: colors.text }]} numberOfLines={1}>
                {t('home_shopRemedies')}
              </Text>
              <Text style={[styles.actionSub, { color: colors.textMuted }]} numberOfLines={1}>
                20,000+ Products
              </Text>
            </View>
          </TouchableOpacity>

          {/* Action 3: Health Records */}
          <TouchableOpacity
            style={[
              styles.actionBox,
              {
                backgroundColor: colors.card,
                borderColor: colors.borderSubtle,
                borderRadius: borderRadius.md,
              },
              shadows.subtle,
            ]}
            onPress={() => navigation.navigate('HealthRecordsTab')}
            activeOpacity={0.85}
          >
            <View style={styles.actionHeaderRow}>
              <View style={[styles.actionIconCircle, { backgroundColor: '#E0F2FE' }]}>
                <Ionicons name="document-text" size={22} color="#0284C7" />
              </View>
              <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
            </View>
            <View style={styles.actionTextContainer}>
              <Text style={[styles.actionTitle, { color: colors.text }]} numberOfLines={1}>
                {t('home_viewRecords')}
              </Text>
              <Text style={[styles.actionSub, { color: colors.textMuted }]} numberOfLines={1}>
                Timeline & Reports
              </Text>
            </View>
          </TouchableOpacity>

          {/* Action 4: My Consultations */}
          <TouchableOpacity
            style={[
              styles.actionBox,
              {
                backgroundColor: colors.card,
                borderColor: colors.borderSubtle,
                borderRadius: borderRadius.md,
              },
              shadows.subtle,
            ]}
            onPress={() => navigation.navigate('ConsultationTab', { screen: 'UpcomingConsultations' })}
            activeOpacity={0.85}
          >
            <View style={styles.actionHeaderRow}>
              <View style={[styles.actionIconCircle, { backgroundColor: colors.successLight }]}>
                <Ionicons name="calendar" size={22} color={colors.success} />
              </View>
              <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
            </View>
            <View style={styles.actionTextContainer}>
              <Text style={[styles.actionTitle, { color: colors.text }]} numberOfLines={1}>
                My Bookings
              </Text>
              <Text style={[styles.actionSub, { color: colors.textMuted }]} numberOfLines={1}>
                {bookings.length} Consultations
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Upcoming Consultation Alert Widget */}
        <View style={styles.widgetSection}>
          <View style={styles.sectionHeaderRow}>
            <Text style={[styles.sectionTitle, { color: colors.text, marginBottom: 0 }]}>
              {t('home_upcomingConsultation')}
            </Text>
            {upcomingBooking && (
              <TouchableOpacity
                onPress={() => navigation.navigate('ConsultationTab', { screen: 'UpcomingConsultations' })}
              >
                <Text style={[styles.viewAllLink, { color: colors.primary }]}>{t('common_viewAll')}</Text>
              </TouchableOpacity>
            )}
          </View>

          {upcomingBooking ? (
            <Card
              variant="elevated"
              style={[
                styles.upcomingCard,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.borderSubtle,
                },
              ]}
              onPress={() => navigation.navigate('ConsultationTab', { screen: 'UpcomingConsultations' })}
            >
              <View style={styles.upcomingHeader}>
                <Avatar
                  uri={upcomingBooking.doctorAvatar}
                  name={upcomingBooking.doctorName}
                  size={50}
                />
                <View style={styles.upcomingDocInfo}>
                  <Text style={[styles.upcomingDocName, { color: colors.text }]}>
                    {upcomingBooking.doctorName}
                  </Text>
                  <Text style={[styles.upcomingDocSpec, { color: colors.secondaryDark }]}>
                    {upcomingBooking.doctorSpecialization}
                  </Text>
                </View>
                <Badge
                  label={upcomingBooking.status === 'pending_sync' ? 'Pending Sync' : 'Confirmed'}
                  variant={upcomingBooking.status === 'pending_sync' ? 'pending' : 'success'}
                  size="sm"
                />
              </View>

              <View style={[styles.divider, { backgroundColor: colors.borderSubtle }]} />

              <View style={styles.upcomingMetaRow}>
                <View style={styles.metaItem}>
                  <Ionicons name="calendar-outline" size={16} color={colors.primary} />
                  <Text style={[styles.metaText, { color: colors.text }]}>
                    {formatDate(upcomingBooking.date)}
                  </Text>
                </View>

                <View style={styles.metaItem}>
                  <Ionicons name="time-outline" size={16} color={colors.primary} />
                  <Text style={[styles.metaText, { color: colors.text }]}>
                    {formatTime(upcomingBooking.time)} ({upcomingBooking.period})
                  </Text>
                </View>
              </View>
            </Card>
          ) : (
            <View
              style={[
                styles.emptyUpcomingBox,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.borderSubtle,
                  borderRadius: borderRadius.md,
                },
                shadows.subtle,
              ]}
            >
              <Ionicons name="calendar-outline" size={32} color={colors.textMuted} />
              <Text style={[styles.emptyUpcomingText, { color: colors.textSecondary }]}>
                {t('home_noUpcoming')}
              </Text>
              <Button
                title={t('consult_bookNow')}
                variant="primary"
                size="sm"
                onPress={() => navigation.navigate('ConsultationTab')}
                style={styles.bookPromptBtn}
              />
            </View>
          )}
        </View>

        {/* Featured Ayurvedic Remedies Carousel */}
        <View style={styles.widgetSection}>
          <View style={styles.sectionHeaderRow}>
            <Text style={[styles.sectionTitle, { color: colors.text, marginBottom: 0 }]}>
              {t('home_shopHighlights')}
            </Text>
            <TouchableOpacity onPress={() => navigation.navigate('ShopTab')}>
              <Text style={[styles.viewAllLink, { color: colors.primary }]}>{t('common_viewAll')}</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.featuredScroll}
            style={styles.featuredScrollView}
          >
            {featuredProducts.map((p) => (
              <TouchableOpacity
                key={p.id}
                style={[
                  styles.featuredCard,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.borderSubtle,
                    borderRadius: borderRadius.md,
                  },
                  shadows.card,
                ]}
                onPress={() =>
                  navigation.navigate('ShopTab', { screen: 'ProductDetail', params: { product: p } })
                }
                activeOpacity={0.88}
              >
                <Image
                  source={{ uri: p.image }}
                  style={[
                    styles.featuredImg,
                    {
                      borderTopLeftRadius: borderRadius.md,
                      borderTopRightRadius: borderRadius.md,
                    },
                  ]}
                  resizeMode="cover"
                />
                <View style={styles.featuredContent}>
                  <Text style={[styles.featuredBrand, { color: colors.secondaryDark }]} numberOfLines={1}>
                    {p.brand}
                  </Text>
                  <Text style={[styles.featuredTitle, { color: colors.text }]} numberOfLines={2}>
                    {p.name}
                  </Text>
                  <Text style={[styles.featuredPrice, { color: colors.primary }]}>
                    {formatCurrency(p.finalPrice)}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  userInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  userTextCol: {
    marginLeft: 10,
    flex: 1,
  },
  greetingText: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  userNameText: {
    fontSize: 16,
    fontWeight: '700',
  },
  headerRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerIconBtn: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  badgePill: {
    position: 'absolute',
    top: -2,
    right: -2,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgePillText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '700',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 48,
  },
  syncNoticeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderWidth: 1,
    marginBottom: 16,
    gap: 12,
  },
  syncNoticeTextCol: {
    flex: 1,
  },
  syncNoticeTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#92400E',
  },
  syncNoticeSub: {
    fontSize: 11,
    color: '#B45309',
    marginTop: 2,
  },
  quoteCard: {
    padding: 14,
    borderWidth: 1,
    marginBottom: 20,
  },
  quoteHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  quoteLabel: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  quoteText: {
    fontSize: 12,
    lineHeight: 18,
    fontStyle: 'italic',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
  },
  quickActionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 12,
    marginBottom: 24,
  },
  actionBox: {
    width: '48.5%',
    padding: 14,
    borderWidth: 1,
    minHeight: 120,
    justifyContent: 'space-between',
  },
  actionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 12,
  },
  actionIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionTextContainer: {
    width: '100%',
  },
  actionTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 3,
  },
  actionSub: {
    fontSize: 11,
    lineHeight: 15,
  },
  widgetSection: {
    marginBottom: 22,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  viewAllLink: {
    fontSize: 13,
    fontWeight: '600',
  },
  upcomingCard: {
    borderWidth: 1,
    padding: 14,
  },
  upcomingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  upcomingDocInfo: {
    flex: 1,
    marginLeft: 12,
  },
  upcomingDocName: {
    fontSize: 15,
    fontWeight: '700',
  },
  upcomingDocSpec: {
    fontSize: 12,
    marginTop: 2,
  },
  divider: {
    height: 1,
    marginVertical: 12,
  },
  upcomingMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    fontSize: 13,
    fontWeight: '600',
  },
  emptyUpcomingBox: {
    padding: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyUpcomingText: {
    fontSize: 13,
    textAlign: 'center',
    marginVertical: 8,
  },
  bookPromptBtn: {
    marginTop: 4,
  },
  featuredScrollView: {
    marginHorizontal: -16,
  },
  featuredScroll: {
    gap: 14,
    paddingLeft: 16,
    paddingRight: 28,
    paddingTop: 6,
    paddingBottom: 18,
  },
  featuredCard: {
    width: 155,
    borderWidth: 1,
    marginBottom: 4,
  },
  featuredImg: {
    width: '100%',
    height: 115,
    backgroundColor: '#F8FAFC',
  },
  featuredContent: {
    padding: 10,
  },
  featuredBrand: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  featuredTitle: {
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 16,
    minHeight: 32,
    marginVertical: 4,
  },
  featuredPrice: {
    fontSize: 13,
    fontWeight: '700',
  },
});
