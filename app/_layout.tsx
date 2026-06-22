import { IconSymbol } from '@/components/ui/icon-symbol';
import { AuthProvider, useAuth } from '@/contexts/auth';
import { SettingsProvider } from '@/contexts/settings';
import { ThemePreferenceProvider } from '@/contexts/theme-preference';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { ActivityIndicator, Pressable, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

export const unstable_settings = {
  anchor: '(tabs)',
};

//Themeprovider
export default function RootLayout() {
  return (
    // GestureHandlerRootView is required for the swipeable todo rows to receive gestures
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemePreferenceProvider>
        <AuthProvider>
          <SettingsProvider>
            <RootStack />
          </SettingsProvider>
        </AuthProvider>
      </ThemePreferenceProvider>
    </GestureHandlerRootView>
  );
}

function RootStack() {
  const colorScheme = useColorScheme();
  const { isAuthenticated, isLoading } = useAuth();

  // While the persisted JWT is being restored, show a spinner instead of the
  // routes so a returning user doesn't briefly see the sign-in screen.
  if (isLoading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator />
      </View>
    );
  }

  //Header and Routes
  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack>
        {/* Signed-in routes: the guard redirects to /auth when not authenticated */}
        <Stack.Protected guard={isAuthenticated}>
          <Stack.Screen
            name="(tabs)"
            options={{
              title: 'ToDos',
              headerRight: ({ tintColor }) => (
                <Pressable
                  onPress={() => router.push('/settings')}
                  style={{ marginRight: 16 }}
                  accessibilityRole="button"
                  accessibilityLabel="Open settings">
                  <IconSymbol size={28} name="gear" color={tintColor ?? '#000'} /> {/* #000 has to be there to fallback */}
                </Pressable>
              ),
            }}
          />
          <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
          <Stack.Screen name="settings" options={{ title: 'Settings' }} />
          <Stack.Screen name="change-password" options={{ title: 'Change password' }} />
        </Stack.Protected>

        {/* Auth route: only reachable while signed out */}
        <Stack.Protected guard={!isAuthenticated}>
          <Stack.Screen name="auth" options={{ headerShown: false }} />
        </Stack.Protected>
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}
