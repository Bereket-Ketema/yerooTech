import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../lib/api';
import { AttendanceRecord } from '../../lib/types';
import { StatusBadge } from '../../components/StatusBadge';

export function ParticipantHistoryScreen() {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadHistory = useCallback(async () => {
    try {
      const res: any = await api.get('/attendance/participant/history/');
      const list = res.results || res.data || res;
      setRecords(Array.isArray(list) ? list : []);
    } catch {
      // ignore
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadHistory();
            }}
          />
        }
      >
        <Text style={styles.title}>Attendance History</Text>
        <Text style={styles.subtitle}>Your recorded check-ins across all sessions</Text>

        {loading ? (
          <ActivityIndicator style={{ marginTop: 24 }} color="#2563EB" />
        ) : records.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons name="time-outline" size={32} color="#94A3B8" />
            <Text style={styles.emptyTitle}>No Attendance Records Yet</Text>
            <Text style={styles.emptySub}>Your submitted check-ins will appear here.</Text>
          </View>
        ) : (
          <View style={styles.list}>
            {records.map((rec: any) => (
              <View key={rec.id} style={styles.rowCard}>
                <View style={styles.rowTop}>
                  <Text style={styles.sessionName} numberOfLines={1}>
                    {rec.session_title || 'Attendance Session'}
                  </Text>
                  <StatusBadge status={rec.status} />
                </View>
                <Text style={styles.meta}>
                  Method: {(rec.method_used || '').replace('_', ' ').toUpperCase()}
                  {rec.gps_distance_meters != null
                    ? ` • ${Math.round(rec.gps_distance_meters)}m`
                    : ''}
                </Text>
                <Text style={styles.dateText}>
                  {rec.recorded_at ? new Date(rec.recorded_at).toLocaleString() : ''}
                </Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F8FAFC' },
  scroll: { padding: 18, paddingBottom: 32, gap: 14 },
  title: { fontSize: 22, fontWeight: '900', color: '#0F172A' },
  subtitle: { fontSize: 12, color: '#64748B' },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 6,
  },
  emptyTitle: { fontSize: 15, fontWeight: '800', color: '#0F172A' },
  emptySub: { fontSize: 12, color: '#64748B', textAlign: 'center' },
  list: { gap: 10 },
  rowCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 5,
  },
  rowTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  sessionName: { flex: 1, fontSize: 14, fontWeight: '800', color: '#0F172A' },
  meta: { fontSize: 11, fontWeight: '600', color: '#475569' },
  dateText: { fontSize: 11, color: '#94A3B8' },
});

