import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { api } from '../../lib/api';
import { AttendanceGroup, AttendanceSession } from '../../lib/types';

export function TakerReportsScreen() {
  const [groups, setGroups] = useState<AttendanceGroup[]>([]);
  const [sessions, setSessions] = useState<AttendanceSession[]>([]);
  const [selectedGroup, setSelectedGroup] = useState('');
  const [selectedSession, setSelectedSession] = useState('');
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    Promise.all([api.get('/groups/'), api.get('/attendance/sessions/')])
      .then(([grpRes, sessRes]: any) => {
        const gList = grpRes.results || grpRes.data || grpRes;
        const sList = sessRes.results || sessRes.data || sessRes;
        setGroups(Array.isArray(gList) ? gList : []);
        setSessions(Array.isArray(sList) ? sList : []);
      })
      .catch(() => {});
  }, []);

  const loadAnalytics = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (selectedGroup) params.set('group_id', selectedGroup);
      if (selectedSession) params.set('session_id', selectedSession);
      const q = params.toString();
      const res: any = await api.get(`/reports/summary/${q ? `?${q}` : ''}`);
      setSummary(res.data || res);
    } catch {
      // ignore
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedGroup, selectedSession]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  const filteredSessions = selectedGroup
    ? sessions.filter((s) => s.group === selectedGroup)
    : sessions;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadAnalytics();
            }}
          />
        }
      >
        <Text style={styles.title}>Reports & Analytics</Text>
        <Text style={styles.subtitle}>Filter attendance metrics by group or session</Text>

        {/* Group Filter */}
        <Text style={styles.filterLabel}>FILTER BY GROUP</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.chipRow}>
            <TouchableOpacity
              style={[styles.chip, !selectedGroup && styles.chipActive]}
              onPress={() => {
                setSelectedGroup('');
                setSelectedSession('');
              }}
            >
              <Text style={[styles.chipText, !selectedGroup && styles.chipTextActive]}>
                All Groups
              </Text>
            </TouchableOpacity>
            {groups.map((g) => (
              <TouchableOpacity
                key={g.id}
                style={[styles.chip, selectedGroup === g.id && styles.chipActive]}
                onPress={() => {
                  setSelectedGroup(g.id);
                  setSelectedSession('');
                }}
              >
                <Text style={[styles.chipText, selectedGroup === g.id && styles.chipTextActive]}>
                  {g.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>

        {/* Session Filter */}
        <Text style={styles.filterLabel}>FILTER BY SESSION</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.chipRow}>
            <TouchableOpacity
              style={[styles.chip, !selectedSession && styles.chipActive]}
              onPress={() => setSelectedSession('')}
            >
              <Text style={[styles.chipText, !selectedSession && styles.chipTextActive]}>
                All Sessions
              </Text>
            </TouchableOpacity>
            {filteredSessions.map((s) => (
              <TouchableOpacity
                key={s.id}
                style={[styles.chip, selectedSession === s.id && styles.chipActive]}
                onPress={() => setSelectedSession(s.id)}
              >
                <Text style={[styles.chipText, selectedSession === s.id && styles.chipTextActive]}>
                  {s.title}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>

        {loading || !summary ? (
          <ActivityIndicator style={{ marginTop: 24 }} color="#2563EB" />
        ) : (
          <>
            <View style={styles.kpiGrid}>
              <View style={[styles.kpiCard, { borderLeftColor: '#059669' }]}>
                <Text style={styles.kpiLabel}>ATTENDANCE RATE</Text>
                <Text style={styles.kpiValue}>{summary.attendance_percentage}%</Text>
              </View>
              <View style={[styles.kpiCard, { borderLeftColor: '#2563EB' }]}>
                <Text style={styles.kpiLabel}>SESSIONS</Text>
                <Text style={styles.kpiValue}>{summary.total_sessions}</Text>
              </View>
              <View style={[styles.kpiCard, { borderLeftColor: '#D97706' }]}>
                <Text style={styles.kpiLabel}>TOTAL ENTRIES</Text>
                <Text style={styles.kpiValue}>{summary.total_records}</Text>
              </View>
              <View style={[styles.kpiCard, { borderLeftColor: '#E11D48' }]}>
                <Text style={styles.kpiLabel}>ABSENCES</Text>
                <Text style={styles.kpiValue}>{summary.absent_count}</Text>
              </View>
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Method Breakdown</Text>
              {summary.method_breakdown?.length === 0 ? (
                <Text style={styles.emptyText}>No records in this filter.</Text>
              ) : (
                summary.method_breakdown?.map((item: any) => {
                  const pct =
                    summary.total_records > 0
                      ? Math.round((item.count / summary.total_records) * 100)
                      : 0;
                  return (
                    <View key={item.method_used} style={{ gap: 4 }}>
                      <View style={styles.rowBetween}>
                        <Text style={styles.methodName}>
                          {(item.method_used || '').replace('_', ' ').toUpperCase()}
                        </Text>
                        <Text style={styles.methodCount}>
                          {item.count} ({pct}%)
                        </Text>
                      </View>
                      <View style={styles.barTrack}>
                        <View style={[styles.barFill, { width: `${pct}%` }]} />
                      </View>
                    </View>
                  );
                })
              )}
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F8FAFC' },
  scroll: { padding: 18, paddingBottom: 36, gap: 12 },
  title: { fontSize: 22, fontWeight: '900', color: '#0F172A' },
  subtitle: { fontSize: 12, color: '#64748B', marginBottom: 4 },
  filterLabel: { fontSize: 10, fontWeight: '800', color: '#64748B', letterSpacing: 0.5 },
  chipRow: { flexDirection: 'row', gap: 8 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  chipActive: { backgroundColor: '#2563EB', borderColor: '#2563EB' },
  chipText: { fontSize: 12, fontWeight: '700', color: '#475569' },
  chipTextActive: { color: '#FFFFFF' },
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 4 },
  kpiCard: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderLeftWidth: 4,
    gap: 4,
  },
  kpiLabel: { fontSize: 10, fontWeight: '800', color: '#64748B' },
  kpiValue: { fontSize: 22, fontWeight: '900', color: '#0F172A' },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 12,
  },
  cardTitle: { fontSize: 15, fontWeight: '800', color: '#0F172A' },
  emptyText: { fontSize: 12, color: '#64748B' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between' },
  methodName: { fontSize: 11, fontWeight: '700', color: '#334155' },
  methodCount: { fontSize: 11, fontWeight: '600', color: '#64748B' },
  barTrack: { height: 7, backgroundColor: '#F1F5F9', borderRadius: 999, overflow: 'hidden' },
  barFill: { height: '100%', backgroundColor: '#2563EB', borderRadius: 999 },
});

