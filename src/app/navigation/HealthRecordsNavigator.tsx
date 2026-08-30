import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { HealthRecordsStackParamList } from './types';
import { HealthTimelineScreen } from '../../features/health-records/screens/HealthTimelineScreen';
import { RecordDetailScreen } from '../../features/health-records/screens/RecordDetailScreen';

const Stack = createNativeStackNavigator<HealthRecordsStackParamList>();

export const HealthRecordsNavigator: React.FC = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name="HealthTimeline" component={HealthTimelineScreen} />
      <Stack.Screen name="RecordDetail" component={RecordDetailScreen as any} />
    </Stack.Navigator>
  );
};
