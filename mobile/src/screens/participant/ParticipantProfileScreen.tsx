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

export function ParticipantProfileScreen() {
  const { user, logout, refreshProfile } = useAuth();
  const { colors } = useTheme();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [department, setDepartment] = useState('');

  // Password change
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [changingPass, setChangingPass] = useState(false);
  const [passMsg, setPassMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const res: any = await api.get('/participants/me/');
        const p = res.data || res;
        setFirstName(p.user?.first_name || '');
        setLastName(p.user?.last_name || '');
        setPhoneNumber(p.user?.phone_number || '');
        setIdentifier(p.identifier || '');
        setDepartment(p.department || '');
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleSaveProfile = async () => {
    setSaving(true);
    setProfileMsg(null);
    try {
      await api.put('/participants/me/', {
        first_name: firstName,
        last_name: lastName,
        phone_number: phoneNumber,
        identifier,
        department,
      });
      setProfileMsg({ ok: true, text: 'Profile updated successfully.' });
      refreshProfile();
    } catch (err: any) {
      setProfileMsg({ ok: false, text: err?.message || 'Failed to update profile.' });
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
      setPassMsg({ ok: true, text: 'Password changed successfully!' });
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
      refreshProfile();
    } catch (err: any) {
      setPassMsg({ ok: false, text: err?.message || 'Failed to change password.' });
    } finally {
      setChangingPass(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.headerRow}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.title, { color: colors.text }]}>Profile &amp; Settings</Text>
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
              <Text style={styles.cardTitle}>Participant Information</Text>
              {profileMsg && (
                <Text style={{ fontSize: 12, fontWeight: '700', color: profileMsg.ok ? '#047857' : '#BE123C' }}>
                  {profileMsg.text}
                </Text>
              )}

              <View style={styles.row}>
                <View style={styles.flex}>
                  <Text style={styles.label}>FIRST NAME</Text>
                  <TextInput value={firstName} onChangeText={setFirstName} style={styles.input} />
                </View>
                <View style={styles.flex}>
                  <Text style={styles.label}>LAST NAME</Text>
                  <TextInput value={lastName} onChangeText={setLastName} style={styles.input} />
                </View>
              </View>

              <Text style={styles.label}>STUDENT / BADGE ID</Text>
              <TextInput value={identifier} onChangeText={setIdentifier} style={styles.input} placeholder="e.g. UGR/1234" placeholderTextColor="#94A3B8" />

              <Text style={styles.label}>DEPARTMENT</Text>
              <TextInput value={department} onChangeText={setDepartment} style={styles.input} placeholder="e.g. Software Engineering" placeholderTextColor="#94A3B8" />

              <Text style={styles.label}>PHONE NUMBER</Text>
              <TextInput value={phoneNumber} onChangeText={setPhoneNumber} keyboardType="phone-pad" style={styles.input} />

              <TouchableOpacity
                style={[styles.primaryBtn, saving && styles.disabled]}
                disabled={saving}
                onPress={handleSaveProfile}
              >
                <Text style={styles.primaryBtnText}>{saving ? 'Saving...' : 'Save Profile'}</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Change Password</Text>
              {user?.must_change_password && (
                <Text style={styles.tempNote}>
                  Please replace your temporary instructor-assigned password.
                </Text>
              )}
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
                style={[styles.darkBtn, changingPass && styles.disabled]}
                disabled={changingPass}
                onPress={handleChangePassword}
              >
                <Text style={styles.primaryBtnText}>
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
  flex: { flex: 1 },
  scroll: { padding: 18, paddingBottom: 40, gap: 16 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 22, fontWeight: '900', color: '#0F172A' },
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
  tempNote: { fontSize: 12, color: '#B45309', fontWeight: '600' },
  row: { flexDirection: 'row', gap: 10 },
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
  disabled: { opacity: 0.6 },
  primaryBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '800' },
});

