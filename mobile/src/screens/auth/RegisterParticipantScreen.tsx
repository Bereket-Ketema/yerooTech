import React, { useState } from 'react';
import {
  ActivityIndicator,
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
import { PasswordInput } from '../../components/PasswordInput';
import { PasswordStrengthMeter } from '../../components/PasswordStrengthMeter';

export function RegisterParticipantScreen({ navigation }: any) {
  const { registerParticipant } = useAuth();
  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    phone_number: '',
    email: '',
    group_code: '',
    password: '',
    confirm_password: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRegister = async () => {
    setError(null);
    if (!form.first_name || !form.last_name || !form.phone_number || !form.email || !form.password) {
      setError('Please fill in all required fields.');
      return;
    }
    if (form.password !== form.confirm_password) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await registerParticipant({
        ...form,
        email: form.email.trim(),
        group_code: form.group_code.trim(),
      });
    } catch (err: any) {
      setError(err?.message || 'Registration failed. Please check your details.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={18} color="#475569" />
            <Text style={styles.backText}>Back to Sign In</Text>
          </TouchableOpacity>

          <Text style={styles.title}>Participant Registration</Text>
          <Text style={styles.subtitle}>
            Create your student account and optionally enter your group code
          </Text>

          <View style={styles.card}>
            {error && (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle" size={18} color="#BE123C" />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            <View style={styles.row}>
              <View style={[styles.field, styles.flex]}>
                <Text style={styles.label}>FIRST NAME</Text>
                <TextInput
                  value={form.first_name}
                  onChangeText={(v) => setForm({ ...form, first_name: v })}
                  placeholder="Bereket"
                  placeholderTextColor="#94A3B8"
                  style={styles.input}
                />
              </View>
              <View style={[styles.field, styles.flex]}>
                <Text style={styles.label}>LAST NAME</Text>
                <TextInput
                  value={form.last_name}
                  onChangeText={(v) => setForm({ ...form, last_name: v })}
                  placeholder="Ketema"
                  placeholderTextColor="#94A3B8"
                  style={styles.input}
                />
              </View>
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>PHONE NUMBER</Text>
              <TextInput
                value={form.phone_number}
                onChangeText={(v) => setForm({ ...form, phone_number: v })}
                placeholder="+251 9..."
                placeholderTextColor="#94A3B8"
                keyboardType="phone-pad"
                style={styles.input}
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>EMAIL ADDRESS</Text>
              <TextInput
                value={form.email}
                onChangeText={(v) => setForm({ ...form, email: v })}
                placeholder="student@university.edu"
                placeholderTextColor="#94A3B8"
                keyboardType="email-address"
                autoCapitalize="none"
                style={styles.input}
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>GROUP / INVITE CODE (OPTIONAL)</Text>
              <TextInput
                value={form.group_code}
                onChangeText={(v) => setForm({ ...form, group_code: v })}
                placeholder="8-char code or invite token"
                placeholderTextColor="#94A3B8"
                autoCapitalize="characters"
                style={[styles.input, styles.mono]}
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>PASSWORD</Text>
              <PasswordInput
                value={form.password}
                onChangeText={(v) => setForm({ ...form, password: v })}
                placeholder="Min 8 characters"
              />
              <PasswordStrengthMeter password={form.password} />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>CONFIRM PASSWORD</Text>
              <PasswordInput
                value={form.confirm_password}
                onChangeText={(v) => setForm({ ...form, confirm_password: v })}
                placeholder="Repeat password"
              />
            </View>

            <TouchableOpacity
              style={[styles.primaryBtn, loading && styles.disabledBtn]}
              onPress={handleRegister}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.primaryBtnText}>Create Account & Join</Text>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F8FAFC' },
  flex: { flex: 1 },
  scroll: { padding: 20, paddingBottom: 40 },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 14,
  },
  backText: { fontSize: 13, fontWeight: '600', color: '#475569' },
  title: { fontSize: 22, fontWeight: '900', color: '#0F172A' },
  subtitle: { fontSize: 12, color: '#64748B', marginTop: 4, marginBottom: 18 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 14,
  },
  row: { flexDirection: 'row', gap: 10 },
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
  errorText: { flex: 1, color: '#BE123C', fontSize: 12, fontWeight: '600' },
  field: { gap: 6 },
  label: { fontSize: 11, fontWeight: '700', color: '#334155', letterSpacing: 0.4 },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 14,
    color: '#0F172A',
  },
  mono: { fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace' },
  primaryBtn: {
    backgroundColor: '#2563EB',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 6,
  },
  disabledBtn: { opacity: 0.6 },
  primaryBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
});

