import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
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
import { AttendanceGroup } from '../../lib/types';

export function ParticipantGroupsScreen() {
  const [groups, setGroups] = useState<AttendanceGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [code, setCode] = useState('');
  const [joining, setJoining] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const loadGroups = useCallback(async () => {
    try {
      const res: any = await api.get('/groups/participant/my-groups/');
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
  }, [loadGroups]);

  const handleJoin = async () => {
    const trimmed = code.trim();
    if (!trimmed) return;
    setJoining(true);
    setFeedback(null);
    try {
      const payload =
        trimmed.length > 12 ? { invite_token: trimmed } : { unique_code: trimmed };
      const res: any = await api.post('/groups/join/', payload);
      setFeedback({ ok: true, msg: res.message || 'Joined group successfully!' });
      setCode('');
      loadGroups();
    } catch (err: any) {
      setFeedback({ ok: false, msg: err?.message || 'Could not join group.' });
    } finally {
      setJoining(false);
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
              loadGroups();
            }}
          />
        }
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.title}>My Groups</Text>
        <Text style={styles.subtitle}>Join a class or organization group with its code</Text>

        {/* Join Group Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Join with Group / Invite Code</Text>
          <View style={styles.row}>
            <TextInput
              value={code}
              onChangeText={setCode}
              placeholder="e.g. AB12CD34"
              placeholderTextColor="#94A3B8"
              autoCapitalize="characters"
              style={styles.input}
            />
            <TouchableOpacity
              style={[styles.joinBtn, (!code.trim() || joining) && styles.disabled]}
              disabled={!code.trim() || joining}
              onPress={handleJoin}
            >
              {joining ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <Text style={styles.joinBtnText}>Join</Text>
              )}
            </TouchableOpacity>
          </View>
          {feedback && (
            <Text style={[styles.feedback, { color: feedback.ok ? '#047857' : '#BE123C' }]}>
              {feedback.msg}
            </Text>
          )}
        </View>

        {loading ? (
          <ActivityIndicator style={{ marginTop: 24 }} color="#2563EB" />
        ) : groups.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons name="school-outline" size={32} color="#94A3B8" />
            <Text style={styles.emptyTitle}>No Enrolled Groups</Text>
            <Text style={styles.emptySub}>Enter a group code above to join your first group.</Text>
          </View>
        ) : (
          <View style={styles.list}>
            {groups.map((g) => (
              <View key={g.id} style={styles.groupCard}>
                <View style={styles.groupTop}>
                  <View style={styles.catPill}>
                    <Text style={styles.catText}>{g.category}</Text>
                  </View>
                  <Text style={styles.codeBadge}>{g.unique_code}</Text>
                </View>
                <Text style={styles.groupName}>{g.name}</Text>
                {!!g.description && <Text style={styles.groupDesc}>{g.description}</Text>}
                <Text style={styles.groupMeta}>
                  Instructor: {g.owner_name} • {g.session_count} sessions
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
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 10,
  },
  cardTitle: { fontSize: 13, fontWeight: '800', color: '#0F172A' },
  row: { flexDirection: 'row', gap: 8 },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#0F172A',
  },
  joinBtn: {
    backgroundColor: '#2563EB',
    borderRadius: 10,
    paddingHorizontal: 18,
    justifyContent: 'center',
  },
  disabled: { opacity: 0.5 },
  joinBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  feedback: { fontSize: 12, fontWeight: '600' },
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
  list: { gap: 12 },
  groupCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 6,
  },
  groupTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  catPill: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  catText: { fontSize: 10, fontWeight: '800', color: '#1D4ED8', textTransform: 'uppercase' },
  codeBadge: { fontSize: 11, fontWeight: '700', color: '#475569' },
  groupName: { fontSize: 16, fontWeight: '800', color: '#0F172A', marginTop: 2 },
  groupDesc: { fontSize: 12, color: '#64748B' },
  groupMeta: { fontSize: 11, color: '#94A3B8', marginTop: 2 },
});

