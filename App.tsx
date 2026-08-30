import React, { useEffect } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { store, persistor } from './src/app/store/store';
import { ThemeProvider, useTheme } from './src/core/theme';
import { I18nProvider } from './src/core/i18n/i18n';
import { ToastProvider } from './src/components/feedback/ToastContext';
import { ErrorBoundary } from './src/core/errors/ErrorBoundary';
import { RootNavigator } from './src/app/navigation/RootNavigator';
import { LoadingIndicator } from './src/components/feedback/LoadingIndicator';
import { syncWorker } from './src/core/sync/syncWorker';

const AppContent: React.FC = () => {
  const { isDark, colors } = useTheme();

  useEffect(() => {
    // 1. Initial queue processing on startup
    syncWorker.processQueue();

    // 2. Foreground resume listener
    const subscription = AppState.addEventListener('change', (nextState: AppStateStatus) => {
      if (nextState === 'active') {
        syncWorker.processQueue();
      }
    });

    return () => subscription.remove();
  }, []);

  return (
    <>
      <StatusBar
        style={isDark ? 'light' : 'dark'}
        backgroundColor={colors.background}
        translucent={true}
      />
      <RootNavigator />
    </>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <SafeAreaProvider>
        <Provider store={store}>
          <PersistGate
            loading={<LoadingIndicator message="Restoring Ayurvedic wellness state..." />}
            persistor={persistor}
          >
            <ThemeProvider>
              <I18nProvider>
                <ToastProvider>
                  <AppContent />
                </ToastProvider>
              </I18nProvider>
            </ThemeProvider>
          </PersistGate>
        </Provider>
      </SafeAreaProvider>
    </ErrorBoundary>
  );
}
