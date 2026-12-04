import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../lib/api';
import { AttendanceGroup, GroupMember } from '../../lib/types';
import { StatusBadge } from '../../components/StatusBadge';

export function TakerGroupDetailScreen({ route }: any) {
  const { groupId } = route.params;
  const [group, setGroup] = useState<AttendanceGroup | null>(null);
  const [members, setMembers] = useState<GroupMember[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      const [grpRes, memRes]: any = await Promise.all([
        api.get(`/groups/${groupId}/`),
        api.get(`/groups/${groupId}/members/`),
      ]);
      setGroup(grpRes.data || grpRes);
      setMembers(memRes.data || memRes || []);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [groupId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleShareCode = async () => {
    if (!group) return;
    await Share.share({
      message: `Join "${group.name}" on YerooTech! Group Code: ${group.unique_code}`,
    });
  };

  const handleRemoveMember = (memberId: string, name: string) => {
    Alert.alert('Remove Member', `Remove ${name} from this group?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.delete(`/groups/${groupId}/remove_member/?participant_id=${memberId}`);
            loadData();
          } catch {}
        },
      },
    ]);
  };

  if (loading || !group) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.card}>
          <View style={styles.topRow}>
            <Text style={styles.cat}>{group.category}</Text>
            <StatusBadge status={group.status} />
          </View>
          <Text style={styles.title}>{group.name}</Text>
          {!!group.description && <Text style={styles.desc}>{group.description}</Text>}

          <View style={styles.codeBox}>
            <View>
              <Text style={styles.codeLabel}>GROUP JOIN CODE</Text>
              <Text style={styles.codeVal}>{group.unique_code}</Text>
            </View>
            <TouchableOpacity style={styles.shareBtn} onPress={handleShareCode}>
              <Ionicons name="share-social-outline" size={16} color="#FFFFFF" />
              <Text style={styles.shareText}>Share</Text>
            </TouchableOpacity>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Enrolled Members ({members.length})</Text>
        {members.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>
              No members enrolled yet. Share the group code above!
            </Text>
          </View>
        ) : (
          <View style={styles.list}>
            {members.map((m) => (
              <View key={m.id} style={styles.memberCard}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.memberName}>{m.participant.full_name}</Text>
                  <Text style={styles.memberEmail}>{m.participant.email}</Text>
                </View>
                <TouchableOpacity
                  onPress={() => handleRemoveMember(m.participant.id, m.participant.full_name)}
                  style={styles.removeBtn}
                >
                  <Ionicons name="person-remove-outline" size={16} color="#BE123C" />
                </TouchableOpacity>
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
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  scroll: { padding: 18, gap: 14 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 8,
  },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cat: { fontSize: 11, fontWeight: '800', color: '#2563EB', textTransform: 'uppercase' },
  title: { fontSize: 20, fontWeight: '900', color: '#0F172A' },
  desc: { fontSize: 12, color: '#64748B' },
  codeBox: {
    marginTop: 8,
    backgroundColor: '#EFF6FF',
    borderColor: '#BFDBFE',
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  codeLabel: { fontSize: 10, fontWeight: '800', color: '#1D4ED8' },
  codeVal: { fontSize: 20, fontWeight: '900', color: '#0F172A', letterSpacing: 2 },
  shareBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#2563EB',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
  },
  shareText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: '#0F172A', marginTop: 4 },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  emptyText: { fontSize: 12, color: '#64748B', textAlign: 'center' },
  list: { gap: 8 },
  memberCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  memberName: { fontSize: 14, fontWeight: '700', color: '#0F172A' },
  memberEmail: { fontSize: 11, color: '#64748B' },
  removeBtn: { padding: 8, borderRadius: 8, backgroundColor: '#FFF1F2' },
});

