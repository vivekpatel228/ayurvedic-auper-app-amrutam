import React from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { RootState } from '../store/rootReducer';
import { MainTabParamList } from './types';
import { DashboardScreen } from '../../features/dashboard/screens/DashboardScreen';
import { ConsultationNavigator } from './ConsultationNavigator';
import { ShopNavigator } from './ShopNavigator';
import { HealthRecordsNavigator } from './HealthRecordsNavigator';
import { ProfileNavigator } from './ProfileNavigator';
import { useTheme } from '../../core/theme';
import { useTranslation } from '../../core/i18n/i18n';

const Tab = createBottomTabNavigator<MainTabParamList>();

export const BottomTabNavigator: React.FC = () => {
  const { colors, shadows } = useTheme();
  const { t } = useTranslation();

  const cartItemCount = useSelector((state: RootState) =>
    Object.values(state.cart.items).reduce((sum, i) => sum + i.quantity, 0)
  );

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.borderSubtle,
          borderTopWidth: 1,
          height: Platform.OS === 'ios' ? 86 : 64,
          paddingBottom: Platform.OS === 'ios' ? 24 : 8,
          paddingTop: 8,
          ...shadows.subtle,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap = 'home';

          if (route.name === 'HomeTab') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'ConsultationTab') {
            iconName = focused ? 'medkit' : 'medkit-outline';
          } else if (route.name === 'ShopTab') {
            iconName = focused ? 'storefront' : 'storefront-outline';
          } else if (route.name === 'HealthRecordsTab') {
            iconName = focused ? 'document-text' : 'document-text-outline';
          } else if (route.name === 'ProfileTab') {
            iconName = focused ? 'person' : 'person-outline';
          }

          return (
            <View style={styles.iconWrapper}>
              <Ionicons name={iconName} size={size} color={color} />
            </View>
          );
        },
      })}
    >
      <Tab.Screen
        name="HomeTab"
        component={DashboardScreen}
        options={{
          tabBarLabel: t('nav_home'),
        }}
      />
      <Tab.Screen
        name="ConsultationTab"
        component={ConsultationNavigator}
        options={{
          tabBarLabel: t('nav_consultation'),
        }}
      />
      <Tab.Screen
        name="ShopTab"
        component={ShopNavigator}
        options={{
          tabBarLabel: t('nav_shop'),
          tabBarBadge: cartItemCount > 0 ? cartItemCount : undefined,
          tabBarBadgeStyle: {
            backgroundColor: colors.accent,
            color: '#FFFFFF',
            fontSize: 10,
            fontWeight: '700',
          },
        }}
      />
      <Tab.Screen
        name="HealthRecordsTab"
        component={HealthRecordsNavigator}
        options={{
          tabBarLabel: t('nav_healthRecords'),
        }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileNavigator}
        options={{
          tabBarLabel: t('nav_profile'),
        }}
      />
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  iconWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
