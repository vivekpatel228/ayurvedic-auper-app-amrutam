/* eslint-disable no-undef */
import '@testing-library/jest-native/extend-expect';

// Mock AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

// Mock expo-secure-store
jest.mock('expo-secure-store', () => {
  const store = new Map();
  return {
    getItemAsync: jest.fn(async (key) => store.get(key) || null),
    setItemAsync: jest.fn(async (key, value) => {
      store.set(key, value);
    }),
    deleteItemAsync: jest.fn(async (key) => {
      store.delete(key);
    }),
  };
});

// Mock expo-localization
jest.mock('expo-localization', () => ({
  getLocales: () => [{ languageCode: 'en', regionCode: 'IN' }],
}));

// Mock expo-font
jest.mock('expo-font', () => ({
  isLoaded: jest.fn(() => true),
  loadAsync: jest.fn(() => Promise.resolve()),
}));

// Mock @expo/vector-icons
jest.mock('@expo/vector-icons', () => {
  const React = require('react');
  const IconMock = (props) => React.createElement('View', { testID: props?.testID });
  return {
    Ionicons: IconMock,
    MaterialCommunityIcons: IconMock,
    Feather: IconMock,
  };
});

// Mock Text module with ES module export
jest.mock('react-native/Libraries/Text/Text', () => {
  const React = require('react');
  const TextComponent = (props) => React.createElement('Text', props, props.children);
  return {
    __esModule: true,
    default: TextComponent,
  };
});

// Mock react-native-reanimated
global.__reanimatedWorkletInit = jest.fn();
