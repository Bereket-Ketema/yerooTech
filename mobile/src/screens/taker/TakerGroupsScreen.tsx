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
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../lib/api';
import { AttendanceGroup } from '../../lib/types';
import { StatusBadge } from '../../components/StatusBadge';

export function TakerGroupsScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const [groups, setGroups] = useState<AttendanceGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('class');
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadGroups = useCallback(async () => {
    try {
      const res: any = await api.get('/groups/');
      const list = res.results || res.data || res;
      setGroups(Array.isArray(list) ? list : []);
    } catch {
      // ignore
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadGroups();
    const unsub = navigation.addListener('focus', loadGroups);
    return unsub;
  }, [loadGroups, navigation]);

  const handleCreate = async () => {
    setError(null);
    if (!name.trim()) {
      setError('Group name is required.');
      return;
    }
    setCreating(true);
    try {
      await api.post('/groups/', {
        name: name.trim(),
        description: description.trim(),
        category,
      });
      setModalOpen(false);
      setName('');
      setDescription('');
      loadGroups();
    } catch (err: any) {
      setError(err?.message || 'Failed to create group.');
    } finally {
      setCreating(false);
    }
  };

  const filtered = groups.filter(
    (g) =>
      g.name.toLowerCase().includes(search.toLowerCase()) ||
      g.unique_code.toLowerCase().includes(search.toLowerCase())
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
              loadGroups();
            }}
          />
        }
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>My Groups</Text>
            <Text style={styles.subtitle}>Classes, teams, and attendance rosters</Text>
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

        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={16} color="#94A3B8" />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search by group name or code..."
            placeholderTextColor="#94A3B8"
            style={styles.searchInput}
          />
        </View>

        {loading ? (
          <ActivityIndicator style={{ marginTop: 24 }} color="#2563EB" />
        ) : filtered.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons name="layers-outline" size={32} color="#94A3B8" />
            <Text style={styles.emptyTitle}>No Groups Found</Text>
            <Text style={styles.emptySub}>Tap "+ New" to create your first group.</Text>
          </View>
        ) : (
          <View style={styles.list}>
            {filtered.map((g) => (
              <TouchableOpacity
                key={g.id}
                style={styles.card}
                onPress={() => navigation.navigate('TakerGroupDetail', { groupId: g.id })}
              >
                <View style={styles.cardTop}>
                  <Text style={styles.codeBadge}>CODE: {g.unique_code}</Text>
                  <StatusBadge status={g.status} />
                </View>
                <Text style={styles.groupName}>{g.name}</Text>
                {!!g.description && (
                  <Text style={styles.groupDesc} numberOfLines={2}>
                    {g.description}
                  </Text>
                )}
                <View style={styles.cardFooter}>
                  <Text style={styles.meta}>
                    {g.participant_count} members • {g.session_count} sessions
                  </Text>
                  <Ionicons name="chevron-forward" size={16} color="#94A3B8" />
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>

      <Modal visible={modalOpen} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { paddingBottom: Math.max(insets.bottom, 20) }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Create Attendance Group</Text>
              <TouchableOpacity onPress={() => setModalOpen(false)}>
                <Ionicons name="close" size={22} color="#64748B" />
              </TouchableOpacity>
            </View>

            {error && <Text style={styles.errText}>{error}</Text>}

            <Text style={styles.label}>GROUP NAME</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="e.g. CS-401 Software Engineering"
              placeholderTextColor="#94A3B8"
              style={styles.input}
            />

            <Text style={styles.label}>CATEGORY</Text>
            <View style={styles.catRow}>
              {['class', 'team', 'event', 'workshop'].map((c) => (
                <TouchableOpacity
                  key={c}
                  style={[styles.catChip, category === c && styles.catChipActive]}
                  onPress={() => setCategory(c)}
                >
                  <Text style={[styles.catChipText, category === c && styles.catChipTextActive]}>
                    {c}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.label}>DESCRIPTION (OPTIONAL)</Text>
            <TextInput
              value={description}
              onChangeText={setDescription}
              placeholder="Short description..."
              placeholderTextColor="#94A3B8"
              multiline
              style={[styles.input, { minHeight: 70, textAlignVertical: 'top' }]}
            />

            <TouchableOpacity
              style={[styles.primaryBtn, creating && { opacity: 0.6 }]}
              disabled={creating}
              onPress={handleCreate}
            >
              <Text style={styles.primaryBtnText}>
                {creating ? 'Creating...' : 'Create Group'}
              </Text>
            </TouchableOpacity>
          </View>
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
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 6,
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  codeBadge: {
    fontSize: 11,
    fontWeight: '800',
    color: '#1D4ED8',
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  groupName: { fontSize: 16, fontWeight: '800', color: '#0F172A', marginTop: 2 },
  groupDesc: { fontSize: 12, color: '#64748B' },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 },
  meta: { fontSize: 11, color: '#94A3B8', fontWeight: '600' },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    gap: 10,
  },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  modalTitle: { fontSize: 17, fontWeight: '800', color: '#0F172A' },
  errText: { fontSize: 12, color: '#BE123C', fontWeight: '600' },
  label: { fontSize: 10, fontWeight: '800', color: '#475569', marginTop: 4 },
  input: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#0F172A',
  },
  catRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  catChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
  },
  catChipActive: { borderColor: '#2563EB', backgroundColor: '#EFF6FF' },
  catChipText: { fontSize: 12, fontWeight: '700', color: '#475569', textTransform: 'capitalize' },
  catChipTextActive: { color: '#1D4ED8' },
  primaryBtn: {
    backgroundColor: '#2563EB',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  primaryBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
});

