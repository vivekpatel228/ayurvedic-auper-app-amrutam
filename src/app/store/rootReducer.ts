import { combineReducers } from '@reduxjs/toolkit';
import authReducer from './authSlice';
import consultationReducer from '../../features/consultation/store/consultationSlice';
import shopReducer from '../../features/shop/store/shopSlice';
import cartReducer from '../../features/shop/store/cartSlice';
import wishlistReducer from '../../features/shop/store/wishlistSlice';
import healthRecordsReducer from '../../features/health-records/store/healthRecordsSlice';
import syncReducer from '../../core/sync/syncSlice';

export const rootReducer = combineReducers({
  auth: authReducer,
  consultation: consultationReducer,
  shop: shopReducer,
  cart: cartReducer,
  wishlist: wishlistReducer,
  healthRecords: healthRecordsReducer,
  sync: syncReducer,
});

export type RootState = ReturnType<typeof rootReducer>;
