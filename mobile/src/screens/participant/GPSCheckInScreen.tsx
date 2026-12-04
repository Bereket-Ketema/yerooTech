import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../lib/api';
import { AttendanceSession } from '../../lib/types';

export function GPSCheckInScreen({ route }: any) {
  const preselectedId = route?.params?.sessionId as string | undefined;
  const [sessions, setSessions] = useState<AttendanceSession[]>([]);
  const [selectedId, setSelectedId] = useState<string>(preselectedId || '');
  const [coords, setCoords] = useState<{ latitude: number; longitude: number; accuracy?: number | null } | null>(null);
  const [locError, setLocError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ success: boolean; message: string } | null>(null);

  const fetchLocation = async () => {
    setLocError(null);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setLocError('Location permission denied. Enable GPS to check in.');
        return;
      }
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      setCoords({
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
        accuracy: pos.coords.accuracy,
      });
    } catch (err: any) {
      setLocError(err?.message || 'Unable to acquire GPS coordinates.');
    }
  };

  useEffect(() => {
    fetchLocation();
    api.get('/attendance/participant/active-sessions/').then((res: any) => {
      const list: AttendanceSession[] = res.results || res.data || res || [];
      const gpsList = list.filter((s) =>
        s.allowed_methods?.length ? s.allowed_methods.includes('gps') : s.attendance_method === 'gps'
      );
      setSessions(gpsList);
      if (!preselectedId && gpsList.length > 0) {
        setSelectedId(gpsList[0].id);
      }
    }).catch(() => {});
  }, [preselectedId]);

  const handleCheckIn = async () => {
    if (!selectedId || !coords) return;
    setSubmitting(true);
    setResult(null);
    try {
      const res: any = await api.post('/attendance/submit/gps/', {
        session_id: selectedId,
        latitude: coords.latitude,
        longitude: coords.longitude,
        accuracy: coords.accuracy || undefined,
      });
      setResult({ success: true, message: res.message || 'GPS attendance recorded!' });
    } catch (err: any) {
      setResult({ success: false, message: err?.message || 'GPS check-in failed.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.card}>
          <View style={styles.rowBetween}>
            <Text style={styles.cardTitle}>Your GPS Coordinates</Text>
            <TouchableOpacity onPress={fetchLocation}>
              <Text style={styles.refreshText}>Refresh</Text>
            </TouchableOpacity>
          </View>
          {locError ? (
            <Text style={styles.errText}>{locError}</Text>
          ) : coords ? (
            <Text style={styles.coordText}>
              Lat: {coords.latitude.toFixed(6)} | Lon: {coords.longitude.toFixed(6)}
              {coords.accuracy ? ` (±${Math.round(coords.accuracy)}m)` : ''}
            </Text>
          ) : (
            <ActivityIndicator color="#059669" />
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Select Active GPS Session</Text>
          {sessions.length === 0 ? (
            <Text style={styles.emptyText}>No active GPS sessions found for your groups.</Text>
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
          style={[styles.primaryBtn, (!selectedId || !coords || submitting) && styles.disabled]}
          disabled={!selectedId || !coords || submitting}
          onPress={handleCheckIn}
        >
          {submitting ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.primaryBtnText}>Submit GPS Check-In</Text>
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
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { fontSize: 14, fontWeight: '800', color: '#0F172A' },
  refreshText: { fontSize: 12, fontWeight: '700', color: '#2563EB' },
  coordText: { fontSize: 12, color: '#047857', fontWeight: '600' },
  errText: { fontSize: 12, color: '#BE123C', fontWeight: '600' },
  emptyText: { fontSize: 12, color: '#64748B' },
  sessBtn: {
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
  },
  sessBtnActive: { borderColor: '#059669', backgroundColor: '#ECFDF5' },
  sessTitle: { fontSize: 13, fontWeight: '700', color: '#0F172A' },
  sessSub: { fontSize: 11, color: '#64748B', marginTop: 2 },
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
    backgroundColor: '#059669',
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: 'center',
  },
  disabled: { opacity: 0.5 },
  primaryBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
});

