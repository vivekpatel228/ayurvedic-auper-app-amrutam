import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ProfileStackParamList } from './types';
import { ProfileScreen } from '../../features/profile/screens/ProfileScreen';
import { OrdersScreen } from '../../features/profile/screens/OrdersScreen';
import { UpcomingConsultationsScreen } from '../../features/consultation/screens/UpcomingConsultationsScreen';
import {
  TermsScreen,
  PrivacyScreen,
  HelpScreen,
} from '../../features/profile/screens/InfoContentScreen';

const Stack = createNativeStackNavigator<ProfileStackParamList>();

export const ProfileNavigator: React.FC = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name="ProfileHome" component={ProfileScreen} />
      <Stack.Screen name="Orders" component={OrdersScreen as any} />
      <Stack.Screen name="UpcomingConsultations" component={UpcomingConsultationsScreen as any} />
      <Stack.Screen name="TermsAndConditions" component={TermsScreen as any} />
      <Stack.Screen name="PrivacyPolicy" component={PrivacyScreen as any} />
      <Stack.Screen name="HelpSupport" component={HelpScreen as any} />
    </Stack.Navigator>
  );
};
