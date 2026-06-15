import { useColorScheme as useRNColorScheme } from 'react-native';

import { useThemePreference } from '@/contexts/theme-preference';

export function useColorScheme() {
  const system = useRNColorScheme();
  const { preference } = useThemePreference();
  if (preference === 'system') return system;
  return preference;
}
