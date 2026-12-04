import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../lib/api';
import { AttendanceGroup, AttendanceSession } from '../../lib/types';
import { StatusBadge } from '../../components/StatusBadge';

const METHOD_OPTIONS = [
  { id: 'qr_code', label: 'QR Code' },
  { id: 'pin', label: 'PIN Code' },
  { id: 'gps', label: 'GPS Geofence' },
  { id: 'manual', label: 'Manual' },
];

export function TakerSessionsScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const [sessions, setSessions] = useState<AttendanceSession[]>([]);
  const [groups, setGroups] = useState<AttendanceGroup[]>([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [selectedGroupId, setSelectedGroupId] = useState('');
  const [methods, setMethods] = useState<string[]>(['qr_code']);
  const [gpsLat, setGpsLat] = useState('');
  const [gpsLon, setGpsLon] = useState('');
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      const query = statusFilter ? `?status=${statusFilter}` : '';
      const [sessRes, grpRes]: any = await Promise.all([
        api.get(`/attendance/sessions/${query}`),
        api.get('/groups/'),
      ]);
      const sessList = sessRes.results || sessRes.data || sessRes;
      const grpList = grpRes.results || grpRes.data || grpRes;
      setSessions(Array.isArray(sessList) ? sessList : []);
      const validGroups = Array.isArray(grpList) ? grpList : [];
      setGroups(validGroups);
      if (validGroups.length > 0 && !selectedGroupId) {
        setSelectedGroupId(validGroups[0].id);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [statusFilter, selectedGroupId]);

  useEffect(() => {
    loadData();
    const unsub = navigation.addListener('focus', loadData);
    return unsub;
  }, [loadData, navigation]);

  const toggleMethod = (id: string) => {
    setMethods((prev) => {
      const next = prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id];
      return next.length > 0 ? next : [id];
    });
  };

  const detectLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;
      const pos = await Location.getCurrentPositionAsync({});
      setGpsLat(pos.coords.latitude.toFixed(6));
      setGpsLon(pos.coords.longitude.toFixed(6));
    } catch {}
  };

  const handleCreate = async () => {
    setError(null);
    if (!title.trim() || !selectedGroupId) {
      setError('Session title and group are required.');
      return;
    }
    setCreating(true);
    try {
      const payload: any = {
        group: selectedGroupId,
        title: title.trim(),
        session_date: new Date().toISOString().split('T')[0],
        attendance_method: methods[0],
        allowed_methods: methods,
        allow_gps_verification: methods.includes('gps'),
      };
      if (gpsLat && gpsLon) {
        payload.gps_latitude = parseFloat(gpsLat);
        payload.gps_longitude = parseFloat(gpsLon);
        payload.gps_radius_meters = 100;
      }
      await api.post('/attendance/sessions/', payload);
      setModalOpen(false);
      setTitle('');
      loadData();
    } catch (err: any) {
      setError(err?.message || 'Failed to create session.');
    } finally {
      setCreating(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadData();
            }}
          />
        }
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Sessions</Text>
            <Text style={styles.subtitle}>Start & manage live attendance</Text>
          </View>
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => {
              setError(null);
              setModalOpen(true);
            }}
          >
            <Ionicons name="add" size={20} color="#FFFFFF" />
            <Text style={styles.addBtnText}>New</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.filterRow}>
          {[
            { id: '', label: 'All' },
            { id: 'active', label: 'Active' },
            { id: 'scheduled', label: 'Scheduled' },
            { id: 'closed', label: 'Closed' },
          ].map((f) => (
            <TouchableOpacity
              key={f.id || 'all'}
              style={[styles.filterChip, statusFilter === f.id && styles.filterChipActive]}
              onPress={() => setStatusFilter(f.id)}
            >
              <Text style={[styles.filterText, statusFilter === f.id && styles.filterTextActive]}>
                {f.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {loading ? (
          <ActivityIndicator style={{ marginTop: 24 }} color="#2563EB" />
        ) : sessions.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons name="calendar-outline" size={32} color="#94A3B8" />
            <Text style={styles.emptyTitle}>No Sessions Found</Text>
            <Text style={styles.emptySub}>Tap "+ New" to create an attendance session.</Text>
          </View>
        ) : (
          <View style={styles.list}>
            {sessions.map((s) => {
              const mList =
                s.allowed_methods && s.allowed_methods.length > 0
                  ? s.allowed_methods
                  : [s.attendance_method];
              return (
                <TouchableOpacity
                  key={s.id}
                  style={styles.card}
                  onPress={() => navigation.navigate('TakerSessionDetail', { sessionId: s.id })}
                >
                  <View style={styles.cardTop}>
                    <Text style={styles.groupName}>{s.group_name}</Text>
                    <StatusBadge status={s.status} />
                  </View>
                  <Text style={styles.sessTitle}>{s.title}</Text>
                  <Text style={styles.sessMeta}>
                    {s.session_date} • {mList.map((m) => m.replace('_', ' ')).join(' + ')}
                  </Text>
                  <View style={styles.cardFooter}>
                    <Text style={styles.countText}>
                      {s.total_records} logged ({s.present_count} present)
                    </Text>
                    <Ionicons name="chevron-forward" size={16} color="#94A3B8" />
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </ScrollView>

      <Modal visible={modalOpen} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <ScrollView contentContainerStyle={styles.modalScroll}>
            <View style={[styles.modalCard, { paddingBottom: Math.max(insets.bottom, 20) }]}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Create Attendance Session</Text>
                <TouchableOpacity onPress={() => setModalOpen(false)}>
                  <Ionicons name="close" size={22} color="#64748B" />
                </TouchableOpacity>
              </View>

              {error && <Text style={styles.errText}>{error}</Text>}

              <Text style={styles.label}>SESSION TITLE</Text>
              <TextInput
                value={title}
                onChangeText={setTitle}
                placeholder="e.g. Week 4 Lecture"
                placeholderTextColor="#94A3B8"
                style={styles.input}
              />

              <Text style={styles.label}>GROUP</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginVertical: 4 }}>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  {groups.map((g) => (
                    <TouchableOpacity
                      key={g.id}
                      style={[styles.chip, selectedGroupId === g.id && styles.chipActive]}
                      onPress={() => setSelectedGroupId(g.id)}
                    >
                      <Text style={[styles.chipText, selectedGroupId === g.id && styles.chipTextActive]}>
                        {g.name}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>

              <View style={styles.rowBetween}>
                <Text style={styles.label}>METHODS (MULTI-SELECT)</Text>
                <TouchableOpacity onPress={() => setMethods(METHOD_OPTIONS.map((m) => m.id))}>
                  <Text style={styles.selectAll}>Select All</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.methodGrid}>
                {METHOD_OPTIONS.map((m) => {
                  const active = methods.includes(m.id);
                  return (
                    <TouchableOpacity
                      key={m.id}
                      style={[styles.methodChip, active && styles.chipActive]}
                      onPress={() => toggleMethod(m.id)}
                    >
                      <Text style={[styles.chipText, active && styles.chipTextActive]}>
                        {m.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {methods.includes('gps') && (
                <View style={styles.gpsBox}>
                  <View style={styles.rowBetween}>
                    <Text style={styles.label}>GPS GEOFENCE</Text>
                    <TouchableOpacity onPress={detectLocation}>
                      <Text style={styles.selectAll}>Use Current Location</Text>
                    </TouchableOpacity>
                  </View>
                  <View style={{ flexDirection: 'row', gap: 8 }}>
                    <TextInput
                      value={gpsLat}
                      onChangeText={setGpsLat}
                      placeholder="Latitude"
                      placeholderTextColor="#94A3B8"
                      keyboardType="numeric"
                      style={[styles.input, { flex: 1 }]}
                    />
                    <TextInput
                      value={gpsLon}
                      onChangeText={setGpsLon}
                      placeholder="Longitude"
                      placeholderTextColor="#94A3B8"
                      keyboardType="numeric"
                      style={[styles.input, { flex: 1 }]}
                    />
                  </View>
                </View>
              )}

              <TouchableOpacity
                style={[styles.primaryBtn, creating && { opacity: 0.6 }]}
                disabled={creating}
                onPress={handleCreate}
              >
                <Text style={styles.primaryBtnText}>
                  {creating ? 'Creating...' : 'Create Session'}
                </Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F8FAFC' },
  scroll: { padding: 18, paddingBottom: 36, gap: 14 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 22, fontWeight: '900', color: '#0F172A' },
  subtitle: { fontSize: 12, color: '#64748B' },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#2563EB',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 12,
  },
  addBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  filterRow: { flexDirection: 'row', gap: 8 },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  filterChipActive: { backgroundColor: '#0F172A', borderColor: '#0F172A' },
  filterText: { fontSize: 12, fontWeight: '700', color: '#475569' },
  filterTextActive: { color: '#FFFFFF' },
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
  emptySub: { fontSize: 12, color: '#64748B' },
  list: { gap: 10 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 5,
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  groupName: { fontSize: 11, fontWeight: '800', color: '#2563EB', textTransform: 'uppercase' },
  sessTitle: { fontSize: 16, fontWeight: '800', color: '#0F172A' },
  sessMeta: { fontSize: 11, color: '#64748B', textTransform: 'capitalize' },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 },
  countText: { fontSize: 11, color: '#475569', fontWeight: '600' },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.5)', justifyContent: 'flex-end' },
  modalScroll: { flexGrow: 1, justifyContent: 'flex-end' },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    gap: 10,
  },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  modalTitle: { fontSize: 17, fontWeight: '800', color: '#0F172A' },
  errText: { fontSize: 12, color: '#BE123C', fontWeight: '600' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  label: { fontSize: 10, fontWeight: '800', color: '#475569', marginTop: 4 },
  selectAll: { fontSize: 11, fontWeight: '700', color: '#2563EB' },
  input: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#0F172A',
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
  },
  methodGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  methodChip: {
    width: '48%',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
  },
  chipActive: { borderColor: '#2563EB', backgroundColor: '#EFF6FF' },
  chipText: { fontSize: 12, fontWeight: '700', color: '#475569' },
  chipTextActive: { color: '#1D4ED8' },
  gpsBox: { gap: 8, paddingTop: 4 },
  primaryBtn: {
    backgroundColor: '#2563EB',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  primaryBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
});

