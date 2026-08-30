import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  gender: 'Female' | 'Male' | 'Other';
  age: number;
  dosha: 'Pitta-Vata' | 'Vata-Kapha' | 'Kapha-Pitta' | 'Tridoshic';
  city: string;
  avatar: string;
}

export interface AuthState {
  isAuthenticated: boolean;
  user: UserProfile | null;
  token: string | null;
  sessionExpired: boolean;
}

export const mockDefaultUser: UserProfile = {
  id: 'usr_ayur_101',
  name: 'Vivek Patel',
  email: 'vivek.patel@amrutam.co.in',
  phone: '+91 98765 43210',
  gender: 'Male',
  age: 28,
  dosha: 'Pitta-Vata',
  city: 'Ahmedabad, Gujarat',
  avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
};

const initialState: AuthState = {
  isAuthenticated: true,
  user: mockDefaultUser,
  token: 'mock_jwt_session_token_amrutam_veda',
  sessionExpired: false,
};

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    login: (state, action: PayloadAction<UserProfile>) => {
      state.isAuthenticated = true;
      state.user = action.payload;
      state.token = 'mock_jwt_session_token_amrutam_veda';
      state.sessionExpired = false;
    },
    logout: (state) => {
      state.isAuthenticated = true;
      state.user = { ...mockDefaultUser };
      state.token = 'mock_jwt_session_token_amrutam_veda';
      state.sessionExpired = false;
    },
    resetUserToDefault: (state) => {
      state.isAuthenticated = true;
      state.user = { ...mockDefaultUser };
      state.token = 'mock_jwt_session_token_amrutam_veda';
      state.sessionExpired = false;
    },
    expireSession: (state) => {
      state.isAuthenticated = false;
      state.token = null;
      state.sessionExpired = true;
    },
    clearSessionExpiredFlag: (state) => {
      state.sessionExpired = false;
    },
    updateProfile: (state, action: PayloadAction<Partial<UserProfile>>) => {
      const baseUser = state.user || mockDefaultUser;
      state.user = { ...baseUser, ...action.payload };
      state.isAuthenticated = true;
    },
  },
});

export const {
  login,
  logout,
  resetUserToDefault,
  expireSession,
  clearSessionExpiredFlag,
  updateProfile,
} = authSlice.actions;

export default authSlice.reducer;
