import React, { useState } from 'react';
import {
  ActivityIndicator,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../lib/auth-context';
import { useTheme } from '../../lib/theme-context';
import { PasswordInput } from '../../components/PasswordInput';
import { ThemeToggle } from '../../components/ThemeToggle';

export function LoginScreen({ navigation }: any) {
  const { login } = useAuth();
  const { colors } = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async () => {
    setError(null);
    if (!email.trim() || !password) {
      setError('Please enter both email and password.');
      return;
    }

    setLoading(true);
    try {
      await login(email.trim(), password);
    } catch (err: any) {
      setError(err?.message || 'Sign in failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ImageBackground
      source={require('../../../assets/images/hero-attendance.jpg')}
      style={styles.bgImage}
      resizeMode="cover"
    >
      <View style={styles.bgOverlay} />
      <SafeAreaView style={styles.safe}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.flex}
        >
          <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
            <View style={styles.topRow}>
              <ThemeToggle />
            </View>
            <View style={styles.brand}>
              <View style={styles.logo}>
                <Text style={styles.logoText}>Y</Text>
              </View>
              <Text style={[styles.title, { color: '#FFFFFF' }]}>YerooTech</Text>
              <Text style={[styles.subtitle, { color: '#CBD5E1' }]}>
                Sign in to your attendance portal
              </Text>
            </View>

            <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            {error && (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle" size={18} color="#BE123C" />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            <View style={styles.field}>
              <Text style={[styles.label, { color: colors.textMuted }]}>EMAIL ADDRESS</Text>
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="student@university.edu"
                placeholderTextColor="#94A3B8"
                keyboardType="email-address"
                autoCapitalize="none"
                style={[styles.input, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text }]}
              />
            </View>

            <View style={styles.field}>
              <Text style={[styles.label, { color: colors.textMuted }]}>PASSWORD</Text>
              <PasswordInput
                value={password}
                onChangeText={setPassword}
                placeholder="••••••••"
              />
            </View>

            <TouchableOpacity
              style={[styles.primaryBtn, loading && styles.disabledBtn]}
              onPress={handleLogin}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.primaryBtnText}>Sign In</Text>
              )}
            </TouchableOpacity>

            <View style={styles.demoSection}>
              <Text style={styles.demoHeading}>QUICK DEMO FILL</Text>
              <View style={styles.demoRow}>
                <TouchableOpacity
                  style={[styles.demoBtn, { backgroundColor: colors.cardAlt, borderColor: colors.border }]}
                  onPress={() => {
                    setError(null);
                    setEmail('student1@yerootech.com');
                    setPassword('Student@123456');
                  }}
                >
                  <Text style={[styles.demoTitle, { color: colors.text }]}>Participant</Text>
                  <Text style={[styles.demoSub, { color: colors.textMuted }]}>student1@yerootech.com</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.demoBtn, { backgroundColor: colors.cardAlt, borderColor: colors.border }]}
                  onPress={() => {
                    setError(null);
                    setEmail('taker@yerootech.com');
                    setPassword('Taker@123456');
                  }}
                >
                  <Text style={[styles.demoTitle, { color: colors.text }]}>Taker</Text>
                  <Text style={[styles.demoSub, { color: colors.textMuted }]}>taker@yerootech.com</Text>
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity
              style={styles.footerLink}
              onPress={() => navigation.navigate('RegisterParticipant')}
            >
              <Text style={[styles.footerText, { color: colors.textMuted }]}>
                New student / participant?{' '}
                <Text style={styles.footerHighlight}>Register here</Text>
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  bgImage: { flex: 1 },
  bgOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.72)',
  },
  safe: { flex: 1 },
  topRow: { alignItems: 'flex-end', marginBottom: 8 },
  flex: { flex: 1 },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  brand: {
    alignItems: 'center',
    marginBottom: 24,
  },
  logo: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#2563EB',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  logoText: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '900',
  },
  title: {
    fontSize: 24,
    fontWeight: '900',
    color: '#0F172A',
  },
  subtitle: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 4,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 14,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFF1F2',
    borderColor: '#FECDD3',
    borderWidth: 1,
    padding: 12,
    borderRadius: 12,
  },
  errorText: {
    flex: 1,
    color: '#BE123C',
    fontSize: 12,
    fontWeight: '600',
  },
  field: { gap: 6 },
  label: {
    fontSize: 11,
    fontWeight: '700',
    color: '#334155',
    letterSpacing: 0.5,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 14,
    color: '#0F172A',
  },
  primaryBtn: {
    backgroundColor: '#2563EB',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  disabledBtn: { opacity: 0.6 },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  demoSection: {
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 14,
    gap: 8,
  },
  demoHeading: {
    fontSize: 10,
    fontWeight: '800',
    color: '#94A3B8',
    textAlign: 'center',
    letterSpacing: 0.8,
  },
  demoRow: {
    flexDirection: 'row',
    gap: 8,
  },
  demoBtn: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 10,
    padding: 10,
  },
  demoTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0F172A',
  },
  demoSub: {
    fontSize: 10,
    color: '#64748B',
    marginTop: 2,
  },
  footerLink: {
    alignItems: 'center',
    paddingTop: 4,
  },
  footerText: {
    fontSize: 12,
    color: '#64748B',
  },
  footerHighlight: {
    color: '#2563EB',
    fontWeight: '700',
  },
});

