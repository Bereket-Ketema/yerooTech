import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../lib/auth-context';
import { useTheme } from '../../lib/theme-context';
import { api } from '../../lib/api';
import { PasswordInput } from '../../components/PasswordInput';
import { PasswordStrengthMeter } from '../../components/PasswordStrengthMeter';
import { ThemeToggle } from '../../components/ThemeToggle';

export function TakerProfileScreen() {
  const { user, logout, refreshProfile } = useAuth();
  const { colors } = useTheme();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const [orgName, setOrgName] = useState('');
  const [address, setAddress] = useState('');
  const [description, setDescription] = useState('');

  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [changingPass, setChangingPass] = useState(false);
  const [passMsg, setPassMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    api.get('/tenants/me/')
      .then((res: any) => {
        const p = res.data || res;
        setOrgName(p.organization_name || '');
        setAddress(p.address || '');
        setDescription(p.description || '');
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSaveOrg = async () => {
    setSaving(true);
    setMsg(null);
    try {
      await api.put('/tenants/me/', {
        organization_name: orgName,
        address,
        description,
      });
      setMsg({ ok: true, text: 'Organization profile updated.' });
      refreshProfile();
    } catch (err: any) {
      setMsg({ ok: false, text: err?.message || 'Failed to save.' });
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async () => {
    setPassMsg(null);
    if (newPassword !== confirmPassword) {
      setPassMsg({ ok: false, text: 'New passwords do not match.' });
      return;
    }
    setChangingPass(true);
    try {
      await api.post('/auth/change-password/', {
        old_password: oldPassword,
        new_password: newPassword,
      });
      setPassMsg({ ok: true, text: 'Password updated!' });
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      setPassMsg({ ok: false, text: err?.message || 'Failed to update password.' });
    } finally {
      setChangingPass(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.headerRow}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.title, { color: colors.text }]}>{user?.full_name}</Text>
            <Text style={[styles.subtitle, { color: colors.textMuted }]}>{user?.email}</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <ThemeToggle />
            <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
              <Text style={styles.logoutText}>Sign Out</Text>
            </TouchableOpacity>
          </View>
        </View>

        {loading ? (
          <ActivityIndicator style={{ marginTop: 24 }} color="#2563EB" />
        ) : (
          <>
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Organization Profile</Text>
              {msg && (
                <Text style={{ fontSize: 12, fontWeight: '700', color: msg.ok ? '#047857' : '#BE123C' }}>
                  {msg.text}
                </Text>
              )}
              <Text style={styles.label}>ORGANIZATION NAME</Text>
              <TextInput value={orgName} onChangeText={setOrgName} style={styles.input} />

              <Text style={styles.label}>ADDRESS</Text>
              <TextInput value={address} onChangeText={setAddress} style={styles.input} />

              <Text style={styles.label}>DESCRIPTION</Text>
              <TextInput
                value={description}
                onChangeText={setDescription}
                multiline
                style={[styles.input, { minHeight: 70, textAlignVertical: 'top' }]}
              />

              <TouchableOpacity
                style={[styles.primaryBtn, saving && { opacity: 0.6 }]}
                disabled={saving}
                onPress={handleSaveOrg}
              >
                <Text style={styles.btnText}>{saving ? 'Saving...' : 'Save Organization'}</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Change Password</Text>
              {passMsg && (
                <Text style={{ fontSize: 12, fontWeight: '700', color: passMsg.ok ? '#047857' : '#BE123C' }}>
                  {passMsg.text}
                </Text>
              )}
              <Text style={styles.label}>CURRENT PASSWORD</Text>
              <PasswordInput value={oldPassword} onChangeText={setOldPassword} />
              <Text style={styles.label}>NEW PASSWORD</Text>
              <PasswordInput value={newPassword} onChangeText={setNewPassword} />
              <PasswordStrengthMeter password={newPassword} />
              <Text style={styles.label}>CONFIRM NEW PASSWORD</Text>
              <PasswordInput value={confirmPassword} onChangeText={setConfirmPassword} />

              <TouchableOpacity
                style={[styles.darkBtn, changingPass && { opacity: 0.6 }]}
                disabled={changingPass}
                onPress={handleChangePassword}
              >
                <Text style={styles.btnText}>
                  {changingPass ? 'Updating...' : 'Update Password'}
                </Text>
              </TouchableOpacity>
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F8FAFC' },
  scroll: { padding: 18, paddingBottom: 36, gap: 16 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 20, fontWeight: '900', color: '#0F172A' },
  subtitle: { fontSize: 12, color: '#64748B' },
  logoutBtn: {
    backgroundColor: '#FFF1F2',
    borderColor: '#FECDD3',
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  logoutText: { color: '#BE123C', fontSize: 12, fontWeight: '700' },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 10,
  },
  cardTitle: { fontSize: 15, fontWeight: '800', color: '#0F172A' },
  label: { fontSize: 10, fontWeight: '700', color: '#475569', marginTop: 4 },
  input: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    color: '#0F172A',
  },
  primaryBtn: {
    backgroundColor: '#2563EB',
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
    marginTop: 6,
  },
  darkBtn: {
    backgroundColor: '#0F172A',
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
    marginTop: 6,
  },
  btnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '800' },
});

