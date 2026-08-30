import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ConsultationStackParamList } from './types';
import { DoctorListScreen } from '../../features/consultation/screens/DoctorListScreen';
import { DoctorDetailScreen } from '../../features/consultation/screens/DoctorDetailScreen';
import { BookingConfirmationScreen } from '../../features/consultation/screens/BookingConfirmationScreen';
import { BookingSuccessScreen } from '../../features/consultation/screens/BookingSuccessScreen';
import { UpcomingConsultationsScreen } from '../../features/consultation/screens/UpcomingConsultationsScreen';

const Stack = createNativeStackNavigator<ConsultationStackParamList>();

export const ConsultationNavigator: React.FC = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name="DoctorList" component={DoctorListScreen} />
      <Stack.Screen name="DoctorDetail" component={DoctorDetailScreen as any} />
      <Stack.Screen name="BookingConfirmation" component={BookingConfirmationScreen as any} />
      <Stack.Screen name="BookingSuccess" component={BookingSuccessScreen as any} />
      <Stack.Screen name="UpcomingConsultations" component={UpcomingConsultationsScreen} />
    </Stack.Navigator>
  );
};
