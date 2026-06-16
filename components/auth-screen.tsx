import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { apiUrl, endpoints } from '@/constants/api';
import { useThemeColor } from '@/hooks/use-theme-color';

// Debug-only backdoor: these credentials always authenticate without hitting the API.
// TODO: remove before shipping to production.
const TEST_USER = { email: 'test', password: 'test' };

type Mode = 'login' | 'signup';

type Props = {
  // Called with the API response once the user is authenticated
  onAuthenticated?: (data: unknown) => void;
};

export function AuthScreen({ onAuthenticated }: Props) {
  const [mode, setMode] = useState<Mode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const text = useThemeColor({}, 'text');
  const icon = useThemeColor({}, 'icon');
  const tint = useThemeColor({}, 'tint');
  const field = useThemeColor({ light: '#EFEFF2', dark: '#1F2123' }, 'background');

  const isSignup = mode === 'signup';

  // POST credentials to the API. /login or /signup depending on the mode.
  const submit = useCallback(async () => {
    if (!email.trim() || !password) {
      setError('Enter your email and password');
      return;
    }
    // Debug backdoor: skip the API entirely for the hardcoded test user.
    // Hand back a fake token so the session persists just like a real login.
    if (email.trim() === TEST_USER.email && password === TEST_USER.password) {
      onAuthenticated?.({ user: TEST_USER.email, test: true, token: 'test-token' });
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(apiUrl(mode === 'signup' ? endpoints.signup : endpoints.login), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      if (!res.ok) throw new Error(`Request failed (${res.status})`);
      const data = await res.json();
      onAuthenticated?.(data);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [email, password, mode, onAuthenticated]);

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.container}>
          <View style={styles.header}>
            <ThemedText type="title">{isSignup ? 'Create account' : 'Welcome back'}</ThemedText>
            <ThemedText style={{ color: icon }}>
              {isSignup ? 'Sign up to start organising your todos' : 'Sign in to your todos'}
            </ThemedText>
          </View>

          <View style={styles.form}>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="Email"
              placeholderTextColor={icon}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              textContentType="emailAddress"
              style={[styles.input, { backgroundColor: field, color: text }]}
            />
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="Password"
              placeholderTextColor={icon}
              secureTextEntry
              autoCapitalize="none"
              autoComplete="password"
              textContentType={isSignup ? 'newPassword' : 'password'}
              returnKeyType="go"
              onSubmitEditing={submit}
              style={[styles.input, { backgroundColor: field, color: text }]}
            />

            {error && <ThemedText style={styles.error}>{error}</ThemedText>}

            <Pressable
              onPress={submit}
              disabled={loading}
              accessibilityRole="button"
              style={[styles.submit, { backgroundColor: tint }, loading && styles.submitDisabled]}>
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <ThemedText style={styles.submitText} lightColor="#fff" darkColor="#fff">
                  {isSignup ? 'Sign up' : 'Sign in'}
                </ThemedText>
              )}
            </Pressable>
          </View>

          <Pressable
            onPress={() => {
              setMode(isSignup ? 'login' : 'signup');
              setError(null);
            }}
            accessibilityRole="button"
            style={styles.switch}>
            <ThemedText style={{ color: icon }}>
              {isSignup ? 'Already have an account? ' : "Don't have an account? "}
              <ThemedText style={{ color: tint }}>{isSignup ? 'Sign in' : 'Sign up'}</ThemedText>
            </ThemedText>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  container: { flex: 1, padding: 24, justifyContent: 'center', gap: 32 },
  header: { gap: 8 },
  form: { gap: 12 },
  input: {
    fontSize: 16,
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderRadius: 10,
  },
  error: { color: '#d23' },
  submit: {
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 4,
  },
  submitDisabled: { opacity: 0.6 },
  submitText: { fontWeight: '600', fontSize: 16 },
  switch: { alignItems: 'center' },
});
