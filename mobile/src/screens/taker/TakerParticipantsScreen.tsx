import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  RefreshControl,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../lib/api';
import { AttendanceGroup } from '../../lib/types';

export function TakerParticipantsScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const [participants, setParticipants] = useState<any[]>([]);
  const [groups, setGroups] = useState<AttendanceGroup[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdCreds, setCreatedCreds] = useState<{
    full_name: string;
    email: string;
    temporary_password: string;
  } | null>(null);

  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone_number: '',
    identifier: '',
    group_id: '',
    password: '',
  });

  const loadData = useCallback(async () => {
    try {
      const [partRes, grpRes]: any = await Promise.all([
        api.get('/participants/taker-list/'),
        api.get('/groups/'),
      ]);
      const pList = partRes.results || partRes.data || partRes;
      const gList = grpRes.results || grpRes.data || grpRes;
      setParticipants(Array.isArray(pList) ? pList : []);
      const validGroups = Array.isArray(gList) ? gList : [];
      setGroups(validGroups);
      if (validGroups.length > 0 && !form.group_id) {
        setForm((prev) => ({ ...prev, group_id: validGroups[0].id }));
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [form.group_id]);

  useEffect(() => {
    loadData();
    const unsub = navigation.addListener('focus', loadData);
    return unsub;
  }, [loadData, navigation]);

  const handleCreateStudent = async () => {
    setError(null);
    if (!form.first_name.trim() || !form.last_name.trim() || !form.email.trim()) {
      setError('First name, last name, and email are required.');
      return;
    }
    setSubmitting(true);
    try {
      const res: any = await api.post('/participants/taker-create/', form);
      setModalOpen(false);
      setCreatedCreds(res.data);
      setForm((prev) => ({
        ...prev,
        first_name: '',
        last_name: '',
        email: '',
        phone_number: '',
        identifier: '',
        password: '',
      }));
      loadData();
    } catch (err: any) {
      setError(err?.message || 'Failed to create student account.');
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = participants.filter(
    (p) =>
      p.user?.full_name?.toLowerCase().includes(search.toLowerCase()) ||
      p.user?.email?.toLowerCase().includes(search.toLowerCase()) ||
      p.identifier?.toLowerCase().includes(search.toLowerCase())
  );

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
            <Text style={styles.title}>Students</Text>
            <Text style={styles.subtitle}>Directory & direct student onboarding</Text>
          </View>
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => {
              setError(null);
              setModalOpen(true);
            }}
          >
            <Ionicons name="person-add-outline" size={16} color="#FFFFFF" />
            <Text style={styles.addBtnText}>Add</Text>
          </TouchableOpacity>
        </View>

        {createdCreds && (
          <View style={styles.credsBanner}>
            <View style={styles.rowBetween}>
              <Text style={styles.credsTitle}>Student Credentials Ready</Text>
              <TouchableOpacity onPress={() => setCreatedCreds(null)}>
                <Ionicons name="close" size={18} color="#047857" />
              </TouchableOpacity>
            </View>
            <Text style={styles.credsText}>
              {createdCreds.full_name} • {createdCreds.email}
            </Text>
            <Text style={styles.credsPass}>
              Temp Password: {createdCreds.temporary_password}
            </Text>
            <TouchableOpacity
              style={styles.shareCredsBtn}
              onPress={() =>
                Share.share({
                  message: `YerooTech Login\nEmail: ${createdCreds.email}\nTemporary Password: ${createdCreds.temporary_password}`,
                })
              }
            >
              <Ionicons name="share-outline" size={14} color="#FFFFFF" />
              <Text style={styles.shareCredsText}>Share Credentials</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={16} color="#94A3B8" />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search by name, email, or student ID..."
            placeholderTextColor="#94A3B8"
            style={styles.searchInput}
          />
        </View>

        {loading ? (
          <ActivityIndicator style={{ marginTop: 24 }} color="#2563EB" />
        ) : filtered.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons name="people-outline" size={32} color="#94A3B8" />
            <Text style={styles.emptyTitle}>No Students Found</Text>
            <Text style={styles.emptySub}>Tap "+ Add" to create a student account directly.</Text>
          </View>
        ) : (
          <View style={styles.list}>
            {filtered.map((item) => (
              <View key={item.id} style={styles.card}>
                <Text style={styles.name}>{item.user?.full_name}</Text>
                <Text style={styles.email}>{item.user?.email}</Text>
                <Text style={styles.meta}>
                  ID: {item.identifier || 'Not set'} • {item.department || 'No dept'}
                </Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      <Modal visible={modalOpen} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <ScrollView contentContainerStyle={styles.modalScroll}>
            <View style={[styles.modalCard, { paddingBottom: Math.max(insets.bottom, 20) }]}>
              <View style={styles.rowBetween}>
                <Text style={styles.modalTitle}>Add Student Account</Text>
                <TouchableOpacity onPress={() => setModalOpen(false)}>
                  <Ionicons name="close" size={22} color="#64748B" />
                </TouchableOpacity>
              </View>

              {error && <Text style={styles.errText}>{error}</Text>}

              <View style={{ flexDirection: 'row', gap: 8 }}>
                <TextInput
                  value={form.first_name}
                  onChangeText={(v) => setForm({ ...form, first_name: v })}
                  placeholder="First name *"
                  placeholderTextColor="#94A3B8"
                  style={[styles.input, { flex: 1 }]}
                />
                <TextInput
                  value={form.last_name}
                  onChangeText={(v) => setForm({ ...form, last_name: v })}
                  placeholder="Last name *"
                  placeholderTextColor="#94A3B8"
                  style={[styles.input, { flex: 1 }]}
                />
              </View>

              <TextInput
                value={form.email}
                onChangeText={(v) => setForm({ ...form, email: v })}
                placeholder="Email *"
                placeholderTextColor="#94A3B8"
                keyboardType="email-address"
                autoCapitalize="none"
                style={styles.input}
              />

              <TextInput
                value={form.identifier}
                onChangeText={(v) => setForm({ ...form, identifier: v })}
                placeholder="Student / Badge ID (optional)"
                placeholderTextColor="#94A3B8"
                style={styles.input}
              />

              <TextInput
                value={form.password}
                onChangeText={(v) => setForm({ ...form, password: v })}
                placeholder="Initial password (blank = auto-generate)"
                placeholderTextColor="#94A3B8"
                style={styles.input}
              />

              <Text style={styles.label}>ENROLL IN GROUP</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  {groups.map((g) => (
                    <TouchableOpacity
                      key={g.id}
                      style={[styles.chip, form.group_id === g.id && styles.chipActive]}
                      onPress={() => setForm({ ...form, group_id: g.id })}
                    >
                      <Text style={[styles.chipText, form.group_id === g.id && styles.chipTextActive]}>
                        {g.name}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>

              <TouchableOpacity
                style={[styles.primaryBtn, submitting && { opacity: 0.6 }]}
                disabled={submitting}
                onPress={handleCreateStudent}
              >
                <Text style={styles.primaryBtnText}>
                  {submitting ? 'Creating...' : 'Create Student Account'}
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
    gap: 6,
    backgroundColor: '#2563EB',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 12,
  },
  addBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  credsBanner: {
    backgroundColor: '#ECFDF5',
    borderColor: '#A7F3D0',
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    gap: 6,
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  credsTitle: { fontSize: 13, fontWeight: '800', color: '#047857' },
  credsText: { fontSize: 12, color: '#065F46' },
  credsPass: { fontSize: 13, fontWeight: '900', color: '#0F172A' },
  shareCredsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    backgroundColor: '#059669',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    marginTop: 4,
  },
  shareCredsText: { color: '#FFFFFF', fontSize: 11, fontWeight: '700' },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  searchInput: { flex: 1, fontSize: 13, color: '#0F172A' },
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
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 4,
  },
  name: { fontSize: 15, fontWeight: '800', color: '#0F172A' },
  email: { fontSize: 12, color: '#475569' },
  meta: { fontSize: 11, color: '#94A3B8' },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.5)', justifyContent: 'flex-end' },
  modalScroll: { flexGrow: 1, justifyContent: 'flex-end' },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    gap: 10,
  },
  modalTitle: { fontSize: 17, fontWeight: '800', color: '#0F172A' },
  errText: { fontSize: 12, color: '#BE123C', fontWeight: '600' },
  label: { fontSize: 10, fontWeight: '800', color: '#475569', marginTop: 4 },
  input: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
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
  chipActive: { borderColor: '#2563EB', backgroundColor: '#EFF6FF' },
  chipText: { fontSize: 12, fontWeight: '700', color: '#475569' },
  chipTextActive: { color: '#1D4ED8' },
  primaryBtn: {
    backgroundColor: '#2563EB',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  primaryBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
});

