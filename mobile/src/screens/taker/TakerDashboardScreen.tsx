import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ImageBackground,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../lib/auth-context';
import { useTheme } from '../../lib/theme-context';
import { api } from '../../lib/api';
import { AttendanceSession } from '../../lib/types';
import { StatusBadge } from '../../components/StatusBadge';
import { ThemeToggle } from '../../components/ThemeToggle';

export function TakerDashboardScreen({ navigation }: any) {
  const { user } = useAuth();
  const { colors } = useTheme();
  const [stats, setStats] = useState<any>(null);
  const [recentSessions, setRecentSessions] = useState<AttendanceSession[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [dashRes, sessRes, notifRes]: any = await Promise.all([
        api.get('/attendance/dashboard/').catch(() => ({ data: null })),
        api.get('/attendance/sessions/').catch(() => ({ results: [] })),
        api.get('/notifications/unread-count/').catch(() => ({ unread_count: 0 })),
      ]);
      const payload = dashRes?.data || dashRes;
      setStats(payload?.stats || payload);
      const list = sessRes?.results || sessRes?.data || sessRes || payload?.recent_sessions;
      setRecentSessions(Array.isArray(list) ? list.slice(0, 5) : []);
      setUnreadCount(notifRes?.unread_count || 0);
    } catch {
      // ignore
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData();
    const unsub = navigation.addListener('focus', loadData);
    return unsub;
  }, [loadData, navigation]);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]} edges={['top']}>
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
        {/* Hero Banner with Team Meeting Background */}
        <ImageBackground
          source={require('../../../assets/images/team-meeting.jpg')}
          style={styles.heroBanner}
          imageStyle={{ borderRadius: 20 }}
        >
          <View style={styles.heroOverlay} />
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <Text style={styles.greetingLight}>Instructor Workspace</Text>
              <Text style={styles.nameLight} numberOfLines={1}>
                {user?.full_name || 'Attendance Taker'}
              </Text>
            </View>

            <View style={styles.headerActions}>
              <ThemeToggle />
              <TouchableOpacity
                style={[styles.iconBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
                onPress={() => navigation.navigate('Notifications')}
              >
                <Ionicons name="notifications-outline" size={19} color={colors.text} />
                {unreadCount > 0 && (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.iconBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
                onPress={() => navigation.navigate('TakerProfile')}
              >
                <Ionicons name="person-circle-outline" size={21} color={colors.text} />
              </TouchableOpacity>
            </View>
          </View>
        </ImageBackground>

        {user?.account_status === 'pending' && (
          <View style={styles.pendingBanner}>
            <Ionicons name="time-outline" size={18} color="#FFFFFF" />
            <Text style={styles.pendingText}>
              Account pending admin approval. Some features are restricted until approved.
            </Text>
          </View>
        )}

        {/* KPI Cards */}
        <View style={styles.kpiGrid}>
          <View style={[styles.kpiCard, { backgroundColor: colors.card, borderColor: colors.border, borderLeftColor: '#4F46E5' }]}>
            <Text style={[styles.kpiLabel, { color: colors.textMuted }]}>GROUPS</Text>
            <Text style={[styles.kpiValue, { color: colors.text }]}>{stats?.total_groups ?? 0}</Text>
          </View>
          <View style={[styles.kpiCard, { backgroundColor: colors.card, borderColor: colors.border, borderLeftColor: '#059669' }]}>
            <Text style={[styles.kpiLabel, { color: colors.textMuted }]}>STUDENTS</Text>
            <Text style={[styles.kpiValue, { color: colors.text }]}>{stats?.total_participants ?? 0}</Text>
          </View>
          <View style={[styles.kpiCard, { backgroundColor: colors.card, borderColor: colors.border, borderLeftColor: '#D97706' }]}>
            <Text style={[styles.kpiLabel, { color: colors.textMuted }]}>TOTAL SESSIONS</Text>
            <Text style={[styles.kpiValue, { color: colors.text }]}>{stats?.total_sessions ?? 0}</Text>
          </View>
          <View style={[styles.kpiCard, { backgroundColor: colors.card, borderColor: colors.border, borderLeftColor: '#7C3AED' }]}>
            <Text style={[styles.kpiLabel, { color: colors.textMuted }]}>TODAY PRESENT</Text>
            <Text style={[styles.kpiValue, { color: colors.text }]}>{stats?.today_present ?? 0}</Text>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.quickRow}>
          <TouchableOpacity
            style={[styles.quickBtn, { backgroundColor: '#2563EB' }]}
            onPress={() => navigation.navigate('Sessions')}
          >
            <Ionicons name="add-circle-outline" size={18} color="#FFFFFF" />
            <Text style={styles.quickBtnText}>New Session</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.quickBtn, { backgroundColor: '#0F172A' }]}
            onPress={() => navigation.navigate('Students')}
          >
            <Ionicons name="person-add-outline" size={18} color="#FFFFFF" />
            <Text style={styles.quickBtnText}>Add Student</Text>
          </TouchableOpacity>
        </View>

        {/* Recent Sessions */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Recent Sessions</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Sessions')}>
            <Text style={[styles.seeAll, { color: colors.primary }]}>See All</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <ActivityIndicator style={{ marginTop: 20 }} color={colors.primary} />
        ) : recentSessions.length === 0 ? (
          <View style={[styles.emptyCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Ionicons name="calendar-outline" size={32} color={colors.textMuted} />
            <Text style={[styles.emptyTitle, { color: colors.text }]}>No Sessions Yet</Text>
            <Text style={[styles.emptySub, { color: colors.textMuted }]}>
              Create a group and start your first attendance session.
            </Text>
          </View>
        ) : (
          <View style={styles.list}>
            {recentSessions.map((sess) => (
              <TouchableOpacity
                key={sess.id}
                style={[styles.sessionCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                onPress={() => navigation.navigate('TakerSessionDetail', { sessionId: sess.id })}
              >
                <View style={styles.sessionTop}>
                  <Text style={[styles.groupName, { color: colors.primary }]}>{sess.group_name}</Text>
                  <StatusBadge status={sess.status} />
                </View>
                <Text style={[styles.sessionTitle, { color: colors.text }]}>{sess.title}</Text>
                <Text style={[styles.sessionMeta, { color: colors.textMuted }]}>
                  {sess.session_date} • {sess.total_records} records ({sess.present_count} present)
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F1F5F9' },
  scroll: { padding: 18, paddingBottom: 36, gap: 16 },
  heroBanner: {
    borderRadius: 20,
    overflow: 'hidden',
    padding: 18,
  },
  heroOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.72)',
    borderRadius: 20,
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  headerLeft: { flex: 1 },
  greetingLight: { fontSize: 12, color: '#CBD5E1', fontWeight: '600' },
  nameLight: { fontSize: 20, fontWeight: '900', color: '#FFFFFF' },
  headerActions: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#E11D48',
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: { color: '#FFFFFF', fontSize: 10, fontWeight: '800' },
  pendingBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#D97706',
    padding: 12,
    borderRadius: 12,
  },
  pendingText: { flex: 1, color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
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
  kpiLabel: { fontSize: 10, fontWeight: '800', color: '#64748B', letterSpacing: 0.5 },
  kpiValue: { fontSize: 22, fontWeight: '900', color: '#0F172A' },
  quickRow: { flexDirection: 'row', gap: 10 },
  quickBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: 12,
  },
  quickBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: '#0F172A' },
  seeAll: { fontSize: 12, fontWeight: '700', color: '#2563EB' },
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
  sessionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 5,
  },
  sessionTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  groupName: { fontSize: 11, fontWeight: '700', color: '#2563EB', textTransform: 'uppercase' },
  sessionTitle: { fontSize: 15, fontWeight: '800', color: '#0F172A' },
  sessionMeta: { fontSize: 11, color: '#64748B' },
});

