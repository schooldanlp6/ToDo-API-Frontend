import { useEffect, useState } from 'react';
import { useColorScheme as useRNColorScheme } from 'react-native';

import { useThemePreference } from '@/contexts/theme-preference';

export function useColorScheme() {
  const [hasHydrated, setHasHydrated] = useState(false);
  useEffect(() => {
    setHasHydrated(true);
  }, []);

  const system = useRNColorScheme();
  const { preference } = useThemePreference();

  if (!hasHydrated) return 'light';
  if (preference === 'system') return system;
  return preference;
}
