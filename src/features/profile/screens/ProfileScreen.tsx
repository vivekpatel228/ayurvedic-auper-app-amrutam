import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { RootState } from '../../../app/store/rootReducer';
import { useTheme } from '../../../core/theme';
import { useTranslation } from '../../../core/i18n/i18n';
import { useToast } from '../../../components/feedback/ToastContext';
import { updateProfile, resetUserToDefault, mockDefaultUser } from '../../../app/store/authSlice';
import { clearOrders } from '../../shop/store/cartSlice';
import { clearBookings } from '../../consultation/store/consultationSlice';
import { ScreenContainer } from '../../../components/layout/ScreenContainer';
import { Header } from '../../../components/layout/Header';
import { Avatar } from '../../../components/ui/Avatar';
import { EditProfileModal } from '../components/EditProfileModal';
import { DeleteAccountModal } from '../components/DeleteAccountModal';

export const ProfileScreen: React.FC<{ navigation?: any }> = ({ navigation }) => {
  const dispatch = useDispatch();
  const { colors, borderRadius, shadows } = useTheme();
  const { t } = useTranslation();
  const { showSuccess } = useToast();

  const user = useSelector((state: RootState) => state.auth.user);
  const activeUser = user || mockDefaultUser;

  const [editProfileModalVisible, setEditProfileModalVisible] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);

  useEffect(() => {
    if (!user) {
      dispatch(resetUserToDefault());
    }
  }, [user, dispatch]);

  const handleDeleteAccount = () => {
    setDeleteModalVisible(false);
    dispatch(resetUserToDefault());
    dispatch(clearOrders());
    dispatch(clearBookings());
    showSuccess('Orders and bookings cleared successfully');
    navigation?.navigate('HomeTab');
  };

  return (
    <ScreenContainer testID="profile-screen">
      <Header
        title={t('profile_title')}
        showBack={false}
      />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* User Card */}
        <TouchableOpacity
          style={[
            styles.userCard,
            {
              backgroundColor: colors.card,
              borderColor: colors.borderSubtle,
              borderRadius: borderRadius.md,
            },
            shadows.card,
          ]}
          onPress={() => setEditProfileModalVisible(true)}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Edit Profile"
        >
          <Avatar uri={user?.avatar} name={user?.name || 'Vivek Patel'} size={64} />
          <View style={styles.userInfo}>
            <Text style={[styles.userName, { color: colors.text }]}>
              {user?.name || 'Vivek Patel'}
            </Text>
            <View style={styles.contactRow}>
              <Ionicons name="call-outline" size={13} color={colors.secondaryDark} style={styles.contactIcon} />
              <Text style={[styles.userContact, { color: colors.secondaryDark }]}>
                {user?.phone || '+91 98765 43210'}
              </Text>
            </View>
            <View style={styles.contactRow}>
              <Ionicons name="mail-outline" size={13} color={colors.textMuted} style={styles.contactIcon} />
              <Text style={[styles.userEmail, { color: colors.textMuted }]}>
                {user?.email || 'vivek.patel@amrutam.co.in'}
              </Text>
            </View>
          </View>
          <Ionicons name="create-outline" size={20} color={colors.primary} />
        </TouchableOpacity>

        {/* Primary Menu Options: Edit Profile, My Orders & My Bookings */}
        <View
          style={[
            styles.sectionCard,
            {
              backgroundColor: colors.card,
              borderColor: colors.borderSubtle,
              borderRadius: borderRadius.md,
            },
            shadows.subtle,
          ]}
        >
          {/* Edit Profile Option */}
          <TouchableOpacity
            style={styles.settingRow}
            onPress={() => setEditProfileModalVisible(true)}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel="Edit Profile"
          >
            <View style={styles.settingLeft}>
              <Ionicons
                name="person-outline"
                size={20}
                color={colors.primary}
                style={styles.settingIcon}
              />
              <Text style={[styles.settingLabel, { color: colors.text }]}>Edit Profile</Text>
            </View>

            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </TouchableOpacity>

          {/* Separate Divider */}
          <View style={[styles.menuDivider, { backgroundColor: colors.borderSubtle }]} />

          {/* My Orders Option */}
          <TouchableOpacity
            style={styles.settingRow}
            onPress={() => navigation?.navigate('Orders')}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel="View My Orders"
          >
            <View style={styles.settingLeft}>
              <Ionicons
                name="bag-handle-outline"
                size={20}
                color={colors.primary}
                style={styles.settingIcon}
              />
              <Text style={[styles.settingLabel, { color: colors.text }]}>My Orders</Text>
            </View>

            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </TouchableOpacity>

          {/* Separate Divider */}
          <View style={[styles.menuDivider, { backgroundColor: colors.borderSubtle }]} />

          {/* My Bookings Option */}
          <TouchableOpacity
            style={styles.settingRow}
            onPress={() => navigation?.navigate('UpcomingConsultations')}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel="View My Bookings"
          >
            <View style={styles.settingLeft}>
              <Ionicons
                name="calendar-outline"
                size={20}
                color={colors.primary}
                style={styles.settingIcon}
              />
              <Text style={[styles.settingLabel, { color: colors.text }]}>My Bookings</Text>
            </View>

            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </TouchableOpacity>
        </View>

        {/* Support & Legal Section */}
        <View
          style={[
            styles.sectionCard,
            {
              backgroundColor: colors.card,
              borderColor: colors.borderSubtle,
              borderRadius: borderRadius.md,
            },
            shadows.subtle,
          ]}
        >
          {/* Help & Support Option */}
          <TouchableOpacity
            style={styles.settingRow}
            onPress={() => navigation?.navigate('HelpSupport')}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel="Help & Support"
          >
            <View style={styles.settingLeft}>
              <Ionicons
                name="help-circle-outline"
                size={20}
                color={colors.primary}
                style={styles.settingIcon}
              />
              <Text style={[styles.settingLabel, { color: colors.text }]}>Help & Support</Text>
            </View>

            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </TouchableOpacity>

          {/* Separate Divider */}
          <View style={[styles.menuDivider, { backgroundColor: colors.borderSubtle }]} />

          {/* Terms and Conditions Option */}
          <TouchableOpacity
            style={styles.settingRow}
            onPress={() => navigation?.navigate('TermsAndConditions')}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel="Terms & Conditions"
          >
            <View style={styles.settingLeft}>
              <Ionicons
                name="document-text-outline"
                size={20}
                color={colors.primary}
                style={styles.settingIcon}
              />
              <Text style={[styles.settingLabel, { color: colors.text }]}>Terms & Conditions</Text>
            </View>

            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </TouchableOpacity>

          {/* Separate Divider */}
          <View style={[styles.menuDivider, { backgroundColor: colors.borderSubtle }]} />

          {/* Privacy Policy Option */}
          <TouchableOpacity
            style={styles.settingRow}
            onPress={() => navigation?.navigate('PrivacyPolicy')}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel="Privacy Policy"
          >
            <View style={styles.settingLeft}>
              <Ionicons
                name="shield-checkmark-outline"
                size={20}
                color={colors.primary}
                style={styles.settingIcon}
              />
              <Text style={[styles.settingLabel, { color: colors.text }]}>Privacy Policy</Text>
            </View>

            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </TouchableOpacity>
        </View>

        {/* Delete Account Button */}
        <TouchableOpacity
          style={styles.deleteAccountBtn}
          onPress={() => setDeleteModalVisible(true)}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="Delete Account"
        >
          <Ionicons
            name="trash-outline"
            size={19}
            color={colors.error}
          />
          <Text style={[styles.deleteAccountText, { color: colors.error }]}>
            Delete Account
          </Text>
        </TouchableOpacity>

        {/* App Version Info */}
        <Text style={[styles.appVersionText, { color: colors.textMuted }]}>
          {t('profile_appVersion')}
        </Text>
      </ScrollView>

      {/* Edit Profile Modal */}
      <EditProfileModal
        visible={editProfileModalVisible}
        onClose={() => setEditProfileModalVisible(false)}
        user={activeUser}
        onSave={(updated) => dispatch(updateProfile(updated))}
      />

      {/* Delete Account Confirmation Modal */}
      <DeleteAccountModal
        visible={deleteModalVisible}
        onClose={() => setDeleteModalVisible(false)}
        onConfirmDelete={handleDeleteAccount}
      />
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 18,
    borderWidth: 1,
    marginBottom: 16,
  },
  userInfo: {
    marginLeft: 14,
    flex: 1,
  },
  userName: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 2,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 3,
  },
  contactIcon: {
    marginRight: 6,
  },
  userContact: {
    fontSize: 13,
    fontWeight: '500',
  },
  userEmail: {
    fontSize: 12,
  },
  sectionCard: {
    padding: 16,
    borderWidth: 1,
    marginBottom: 16,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  menuDivider: {
    height: 1,
    marginVertical: 2,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingIcon: {
    marginRight: 12,
  },
  settingLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  deleteAccountBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    marginTop: 6,
    marginBottom: 6,
    gap: 8,
  },
  deleteAccountText: {
    fontSize: 14,
    fontWeight: '600',
  },
  appVersionText: {
    fontSize: 11,
    textAlign: 'center',
    marginVertical: 12,
  },
});
