import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { Toast, ToastMessage, ToastType } from './Toast';

interface ToastContextValue {
  showToast: (message: string, type?: ToastType, durationMs?: number) => void;
  showSuccess: (message: string) => void;
  showError: (message: string) => void;
  showWarning: (message: string) => void;
  showInfo: (message: string) => void;
  hideToast: () => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export const ToastProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const hideToast = useCallback(() => {
    setToast(null);
  }, []);

  const showToast = useCallback(
    (message: string, type: ToastType = 'info', durationMs = 3500) => {
      setToast({
        id: `toast_${Date.now()}`,
        message,
        type,
        durationMs,
      });
    },
    []
  );

  const showSuccess = useCallback(
    (message: string) => showToast(message, 'success'),
    [showToast]
  );
  const showError = useCallback(
    (message: string) => showToast(message, 'error', 4500),
    [showToast]
  );
  const showWarning = useCallback(
    (message: string) => showToast(message, 'warning', 4000),
    [showToast]
  );
  const showInfo = useCallback(
    (message: string) => showToast(message, 'info'),
    [showToast]
  );

  return (
    <ToastContext.Provider
      value={{ showToast, showSuccess, showError, showWarning, showInfo, hideToast }}
    >
      {children}
      {toast && <Toast toast={toast} onDismiss={hideToast} />}
    </ToastContext.Provider>
  );
};

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  if (!context) {
    return {
      showToast: () => {},
      showSuccess: () => {},
      showError: () => {},
      showWarning: () => {},
      showInfo: () => {},
      hideToast: () => {},
    };
  }
  return context;
}
