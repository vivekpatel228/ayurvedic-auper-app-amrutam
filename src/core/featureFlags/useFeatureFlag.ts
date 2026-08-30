import { useState, useEffect } from 'react';
import { FeatureFlags, getFeatureFlag, subscribeToFeatureFlags } from './featureFlags';

export function useFeatureFlag(flag: keyof FeatureFlags): boolean {
  const [isEnabled, setIsEnabled] = useState<boolean>(() => getFeatureFlag(flag));

  useEffect(() => {
    setIsEnabled(getFeatureFlag(flag));
    const unsubscribe = subscribeToFeatureFlags((flags) => {
      setIsEnabled(flags[flag]);
    });
    return unsubscribe;
  }, [flag]);

  return isEnabled;
}
