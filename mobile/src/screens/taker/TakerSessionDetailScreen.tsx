import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../lib/api';
import { AttendanceRecord, AttendanceSession, GroupMember } from '../../lib/types';
import { StatusBadge } from '../../components/StatusBadge';

export function TakerSessionDetailScreen({ route }: any) {
  const { sessionId } = route.params;
  const [session, setSession] = useState<AttendanceSession | null>(null);
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [members, setMembers] = useState<GroupMember[]>([]);
  const [qrBase64, setQrBase64] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadAll = useCallback(async () => {
    try {
      const sessRes: any = await api.get(`/attendance/sessions/${sessionId}/`);
      const sessData: AttendanceSession = sessRes.data || sessRes;
      setSession(sessData);

      const [recRes, memRes]: any = await Promise.all([
        api.get(`/attendance/sessions/${sessionId}/records/`),
        api.get(`/groups/${sessData.group}/members/`),
      ]);
      setRecords(recRes.data || recRes || []);
      setMembers(memRes.data || memRes || []);

      const supportsQr =
        sessData.allowed_methods?.includes('qr_code') ||
        sessData.attendance_method === 'qr_code';
      if (sessData.status === 'active' && supportsQr) {
        const qrRes: any = await api.get(`/attendance/sessions/${sessionId}/qr_code/`);
        if (qrRes?.data?.qr_code) {
          setQrBase64(qrRes.data.qr_code);
        }
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [sessionId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleStart = async () => {
    try {
      await api.post(`/attendance/sessions/${sessionId}/start/`);
      loadAll();
    } catch {}
  };

  const handleClose = () => {
    Alert.alert('Close Session', 'Close attendance for this session?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Close',
        onPress: async () => {
          await api.post(`/attendance/sessions/${sessionId}/close/`);
          loadAll();
        },
      },
    ]);
  };

  const handleRefreshQr = async () => {
    try {
      const res: any = await api.post(`/attendance/sessions/${sessionId}/refresh_qr/`);
      if (res?.data?.qr_code) setQrBase64(res.data.qr_code);
    } catch {}
  };

  const handleManualMark = async (participantId: string, status: 'present' | 'late' | 'absent' | 'excused') => {
    try {
      await api.post(`/attendance/sessions/${sessionId}/manual_attendance/`, {
        participant_id: participantId,
        status,
        reason: 'Marked from mobile app',
      });
      loadAll();
    } catch (err: any) {
      Alert.alert('Error', err?.message || 'Failed to mark attendance.');
    }
  };

  const handleBulkAllPresent = async () => {
    if (members.length === 0) return;
    try {
      await api.post(`/attendance/sessions/${sessionId}/bulk_manual/`, {
        records: members.map((m) => ({
          participant_id: m.participant.id,
          status: 'present',
        })),
      });
      loadAll();
    } catch (err: any) {
      Alert.alert('Error', err?.message || 'Bulk mark failed.');
    }
  };

  if (loading || !session) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  const methods =
    session.allowed_methods && session.allowed_methods.length > 0
      ? session.allowed_methods
      : [session.attendance_method];

  const recordMap = new Map(records.map((r) => [r.participant, r]));

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadAll();
            }}
          />
        }
      >
        {/* Header Card */}
        <View style={styles.card}>
          <View style={styles.rowBetween}>
            <Text style={styles.groupName}>{session.group_name}</Text>
            <StatusBadge status={session.status} />
          </View>
          <Text style={styles.title}>{session.title}</Text>
          <Text style={styles.meta}>
            {session.session_date} • {methods.map((m) => m.replace('_', ' ')).join(' + ')}
          </Text>

          <View style={styles.controls}>
            {(session.status === 'scheduled' || session.status === 'closed') && (
              <TouchableOpacity style={[styles.ctrlBtn, { backgroundColor: '#059669' }]} onPress={handleStart}>
                <Ionicons name="play" size={16} color="#FFFFFF" />
                <Text style={styles.ctrlText}>
                  {session.status === 'closed' ? 'Reopen Session' : 'Start Session'}
                </Text>
              </TouchableOpacity>
            )}
            {session.status === 'active' && (
              <TouchableOpacity style={[styles.ctrlBtn, { backgroundColor: '#0F172A' }]} onPress={handleClose}>
                <Ionicons name="stop-circle-outline" size={16} color="#FFFFFF" />
                <Text style={styles.ctrlText}>Close Session</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Active Method Panels */}
        {session.status === 'active' && methods.includes('qr_code') && (
          <View style={[styles.card, { alignItems: 'center' }]}>
            <View style={[styles.rowBetween, { width: '100%' }]}>
              <Text style={styles.cardTitle}>Live Session QR Code</Text>
              <TouchableOpacity onPress={handleRefreshQr}>
                <Text style={styles.linkText}>Refresh QR</Text>
              </TouchableOpacity>
            </View>
            {qrBase64 ? (
              <Image
                source={{ uri: qrBase64.startsWith('data:') ? qrBase64 : `data:image/png;base64,${qrBase64}` }}
                style={styles.qrImage}
                resizeMode="contain"
              />
            ) : (
              <ActivityIndicator color="#2563EB" style={{ marginVertical: 20 }} />
            )}
          </View>
        )}

        {session.status === 'active' && methods.includes('pin') && (
          <View style={[styles.card, { alignItems: 'center' }]}>
            <Text style={styles.cardTitle}>Temporary Session PIN</Text>
            <View style={styles.pinBox}>
              <Text style={styles.pinText}>{session.pin_code || '------'}</Text>
            </View>
          </View>
        )}

        {/* Manual Roster */}
        <View style={styles.rowBetween}>
          <Text style={styles.sectionTitle}>Roster ({members.length})</Text>
          {members.length > 0 && (
            <TouchableOpacity style={styles.bulkBtn} onPress={handleBulkAllPresent}>
              <Text style={styles.bulkBtnText}>Mark All Present</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.list}>
          {members.map((m) => {
            const rec = recordMap.get(m.participant.id);
            return (
              <View key={m.id} style={styles.memberCard}>
                <View style={styles.rowBetween}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.memberName}>{m.participant.full_name}</Text>
                    <Text style={styles.memberEmail}>{m.participant.email}</Text>
                  </View>
                  {rec ? <StatusBadge status={rec.status} /> : <StatusBadge status="unmarked" />}
                </View>

                <View style={styles.markRow}>
                  {(['present', 'late', 'excused', 'absent'] as const).map((st) => {
                    const active = rec?.status === st;
                    return (
                      <TouchableOpacity
                        key={st}
                        style={[styles.markBtn, active && styles.markBtnActive]}
                        onPress={() => handleManualMark(m.participant.id, st)}
                      >
                        <Text style={[styles.markText, active && styles.markTextActive]}>
                          {st.charAt(0).toUpperCase() + st.slice(1)}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F8FAFC' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  scroll: { padding: 18, paddingBottom: 36, gap: 14 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 8,
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  groupName: { fontSize: 11, fontWeight: '800', color: '#2563EB', textTransform: 'uppercase' },
  title: { fontSize: 20, fontWeight: '900', color: '#0F172A' },
  meta: { fontSize: 12, color: '#64748B', textTransform: 'capitalize' },
  controls: { flexDirection: 'row', gap: 10, marginTop: 6 },
  ctrlBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: 12,
  },
  ctrlText: { color: '#FFFFFF', fontSize: 13, fontWeight: '800' },
  cardTitle: { fontSize: 14, fontWeight: '800', color: '#0F172A' },
  linkText: { fontSize: 12, fontWeight: '700', color: '#2563EB' },
  qrImage: { width: 210, height: 210, marginTop: 8 },
  pinBox: {
    backgroundColor: '#FFFBEB',
    borderColor: '#FDE68A',
    borderWidth: 2,
    borderRadius: 14,
    paddingHorizontal: 24,
    paddingVertical: 12,
    marginTop: 4,
  },
  pinText: { fontSize: 28, fontWeight: '900', letterSpacing: 6, color: '#92400E' },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: '#0F172A' },
  bulkBtn: {
    backgroundColor: '#ECFDF5',
    borderColor: '#A7F3D0',
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  bulkBtnText: { fontSize: 11, fontWeight: '800', color: '#047857' },
  list: { gap: 10 },
  memberCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 10,
  },
  memberName: { fontSize: 14, fontWeight: '700', color: '#0F172A' },
  memberEmail: { fontSize: 11, color: '#64748B' },
  markRow: { flexDirection: 'row', gap: 6 },
  markBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
  },
  markBtnActive: { backgroundColor: '#2563EB', borderColor: '#2563EB' },
  markText: { fontSize: 11, fontWeight: '700', color: '#475569' },
  markTextActive: { color: '#FFFFFF' },
});

