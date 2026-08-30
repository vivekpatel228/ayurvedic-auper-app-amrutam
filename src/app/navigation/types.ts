import { LinkingOptions } from '@react-navigation/native';
import { Doctor, TimeSlot } from '../../mocks/generators/doctorGenerator';
import { BookingRecord } from '../../mocks/handlers/doctorApiHandler';
import { Product } from '../../mocks/generators/productGenerator';
import { OrderConfirmation } from '../../mocks/handlers/shopApiHandler';
import { HealthRecord } from '../../mocks/generators/healthRecordGenerator';

export type RootStackParamList = {
  MainTabs: undefined;
  DoctorDetail: { doctor: Doctor };
  BookingConfirmation: { doctor: Doctor; slot: TimeSlot };
  BookingSuccess: { booking: BookingRecord; isOffline?: boolean };
  ProductDetail: { product: Product };
  Cart: undefined;
  Wishlist: undefined;
  Checkout: { totalAmount: number; promoApplied?: { code: string; percent: number } | null };
  OrderSuccess: { order: OrderConfirmation; isOffline?: boolean };
  Orders: undefined;
  RecordDetail: { record: HealthRecord };
  UpcomingConsultations: undefined;
};

export type MainTabParamList = {
  HomeTab: undefined;
  ConsultationTab: undefined;
  ShopTab: undefined;
  HealthRecordsTab: undefined;
  ProfileTab: undefined;
};

export type ConsultationStackParamList = {
  DoctorList: undefined;
  DoctorDetail: { doctor: Doctor };
  BookingConfirmation: { doctor: Doctor; slot: TimeSlot };
  BookingSuccess: { booking: BookingRecord; isOffline?: boolean };
  UpcomingConsultations: undefined;
};

export type ShopStackParamList = {
  ProductCatalog: undefined;
  ProductDetail: { product: Product };
  Cart: undefined;
  Wishlist: undefined;
  Checkout: { totalAmount: number; promoApplied?: { code: string; percent: number } | null };
  OrderSuccess: { order: OrderConfirmation; isOffline?: boolean };
  Orders: undefined;
};

export type HealthRecordsStackParamList = {
  HealthTimeline: undefined;
  RecordDetail: { record: HealthRecord };
};

export type ProfileStackParamList = {
  ProfileHome: undefined;
  Orders: undefined;
  UpcomingConsultations: undefined;
  TermsAndConditions: undefined;
  PrivacyPolicy: undefined;
  HelpSupport: undefined;
};

export const linkingConfig: LinkingOptions<RootStackParamList> = {
  prefixes: ['amrutam://', 'app://', 'https://amrutam.co.in'],
  config: {
    screens: {
      MainTabs: {
        screens: {
          HomeTab: 'home',
          ConsultationTab: {
            screens: {
              DoctorList: 'doctors',
              DoctorDetail: 'doctors/:doctorId',
              UpcomingConsultations: 'consultations',
            },
          },
          ShopTab: {
            screens: {
              ProductCatalog: 'shop',
              ProductDetail: 'shop/:productId',
              Cart: 'cart',
              Wishlist: 'wishlist',
              Orders: 'orders',
            },
          },
          HealthRecordsTab: {
            screens: {
              HealthTimeline: 'records',
              RecordDetail: 'records/:recordId',
            },
          },
          ProfileTab: {
            screens: {
              ProfileHome: 'profile',
              Orders: 'profile/orders',
            },
          },
        },
      },
    },
  },
};
