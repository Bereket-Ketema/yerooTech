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
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../lib/api';
import { AttendanceSession } from '../../lib/types';

export function PINCheckInScreen({ route }: any) {
  const preselectedId = route?.params?.sessionId as string | undefined;
  const [sessions, setSessions] = useState<AttendanceSession[]>([]);
  const [selectedId, setSelectedId] = useState<string>(preselectedId || '');
  const [pinCode, setPinCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ success: boolean; message: string } | null>(null);

  useEffect(() => {
    api.get('/attendance/participant/active-sessions/').then((res: any) => {
      const list: AttendanceSession[] = res.results || res.data || res || [];
      const pinList = list.filter((s) =>
        s.allowed_methods?.length ? s.allowed_methods.includes('pin') : s.attendance_method === 'pin'
      );
      setSessions(pinList);
      if (!preselectedId && pinList.length > 0) {
        setSelectedId(pinList[0].id);
      }
    }).catch(() => {});
  }, [preselectedId]);

  const handleSubmit = async () => {
    if (!selectedId || !pinCode.trim()) return;
    setSubmitting(true);
    setResult(null);
    try {
      const res: any = await api.post('/attendance/submit/pin/', {
        session_id: selectedId,
        pin_code: pinCode.trim(),
      });
      setResult({ success: true, message: res.message || 'PIN attendance recorded!' });
      setPinCode('');
    } catch (err: any) {
      setResult({ success: false, message: err?.message || 'Invalid or expired PIN.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Select Active PIN Session</Text>
          {sessions.length === 0 ? (
            <Text style={styles.emptyText}>No active PIN sessions found for your groups.</Text>
          ) : (
            sessions.map((s) => (
              <TouchableOpacity
                key={s.id}
                style={[styles.sessBtn, selectedId === s.id && styles.sessBtnActive]}
                onPress={() => setSelectedId(s.id)}
              >
                <Text style={styles.sessTitle}>{s.title}</Text>
                <Text style={styles.sessSub}>{s.group_name}</Text>
              </TouchableOpacity>
            ))
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Enter 6-Digit Session PIN</Text>
          <TextInput
            value={pinCode}
            onChangeText={setPinCode}
            placeholder="000000"
            placeholderTextColor="#94A3B8"
            keyboardType="number-pad"
            maxLength={10}
            style={styles.pinInput}
          />
        </View>

        {result && (
          <View style={[styles.alert, result.success ? styles.alertOk : styles.alertErr]}>
            <Ionicons
              name={result.success ? 'checkmark-circle' : 'alert-circle'}
              size={20}
              color={result.success ? '#047857' : '#BE123C'}
            />
            <Text style={[styles.alertText, { color: result.success ? '#047857' : '#BE123C' }]}>
              {result.message}
            </Text>
          </View>
        )}

        <TouchableOpacity
          style={[styles.primaryBtn, (!selectedId || !pinCode.trim() || submitting) && styles.disabled]}
          disabled={!selectedId || !pinCode.trim() || submitting}
          onPress={handleSubmit}
        >
          {submitting ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.primaryBtnText}>Verify PIN & Check In</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F8FAFC' },
  scroll: { padding: 18, gap: 14 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 10,
  },
  cardTitle: { fontSize: 14, fontWeight: '800', color: '#0F172A' },
  emptyText: { fontSize: 12, color: '#64748B' },
  sessBtn: {
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
  },
  sessBtnActive: { borderColor: '#D97706', backgroundColor: '#FFFBEB' },
  sessTitle: { fontSize: 13, fontWeight: '700', color: '#0F172A' },
  sessSub: { fontSize: 11, color: '#64748B', marginTop: 2 },
  pinInput: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 12,
    paddingVertical: 14,
    fontSize: 24,
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: 8,
    color: '#0F172A',
  },
  alert: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  alertOk: { backgroundColor: '#ECFDF5', borderColor: '#A7F3D0' },
  alertErr: { backgroundColor: '#FFF1F2', borderColor: '#FECDD3' },
  alertText: { flex: 1, fontSize: 12, fontWeight: '700' },
  primaryBtn: {
    backgroundColor: '#D97706',
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: 'center',
  },
  disabled: { opacity: 0.5 },
  primaryBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
});

