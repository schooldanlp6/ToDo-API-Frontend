//Theme Settings
import { Pressable, StyleSheet, Switch, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useAuth } from '@/contexts/auth';
import { useSettings } from '@/contexts/settings';
import { useThemePreference, type ThemePreference } from '@/contexts/theme-preference';
import { useThemeColor } from '@/hooks/use-theme-color';

const OPTIONS: { value: ThemePreference; label: string }[] = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

export default function SettingsScreen() {
  const { preference, setPreference } = useThemePreference();
  const { showDoneTab, setShowDoneTab } = useSettings();
  const { signOut } = useAuth();
  const tint = useThemeColor({}, 'tint');
  const border = useThemeColor({}, 'icon');

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="subtitle">Appearance</ThemedText>
      <View style={styles.group}>
        {OPTIONS.map((opt) => {
          const selected = preference === opt.value;
          return (
            <Pressable
              key={opt.value}
              onPress={() => setPreference(opt.value)}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              style={[
                styles.option,
                { borderColor: selected ? tint : border },
                selected && { backgroundColor: tint + '22' },
              ]}>
              <ThemedText style={selected ? { color: tint } : undefined}>{opt.label}</ThemedText>
            </Pressable>
          );
        })}
      </View>

      <ThemedText type="subtitle">Navigation</ThemedText>
      {/* Toggles the Done tab in the bottom nav */}
      <View style={styles.toggleRow}>
        <ThemedText>Show Done tab</ThemedText>
        <Switch value={showDoneTab} onValueChange={setShowDoneTab} trackColor={{ true: tint }} />
      </View>

      <ThemedText type="subtitle">Account</ThemedText>
      {/* Signing out flips the auth guard in _layout.tsx, sending you back to /auth */}
      <Pressable
        onPress={signOut}
        accessibilityRole="button"
        style={[styles.option, { borderColor: border }]}>
        <ThemedText style={{ color: tint }}>Sign out</ThemedText>
      </Pressable>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    gap: 12,
  },
  group: {
    flexDirection: 'row',
    gap: 8,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  option: {
    flex: 1,
    paddingVertical: 12,
    borderWidth: 1,
    borderRadius: 8,
    alignItems: 'center',
  },
});
