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
import { ThemeToggle } from '../../components/ThemeToggle';

export function ParticipantHomeScreen({ navigation }: any) {
  const { user } = useAuth();
  const { colors } = useTheme();
  const [sessions, setSessions] = useState<AttendanceSession[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [sessRes, notifRes]: any = await Promise.all([
        api.get('/attendance/participant/active-sessions/'),
        api.get('/notifications/unread-count/').catch(() => ({ unread_count: 0 })),
      ]);
      const list = sessRes.results || sessRes.data || sessRes;
      setSessions(Array.isArray(list) ? list : []);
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
        {/* Hero Banner with Campus Background */}
        <ImageBackground
          source={require('../../../assets/images/campus-hall.jpg')}
          style={styles.heroBanner}
          imageStyle={{ borderRadius: 20 }}
        >
          <View style={styles.heroOverlay} />
          <View style={styles.header}>
            <View style={{ flex: 1 }}>
              <Text style={styles.greetingLight}>Welcome back,</Text>
              <Text style={styles.nameLight} numberOfLines={1}>
                {user?.full_name || 'Participant'}
              </Text>
            </View>
            <View style={styles.headerActions}>
              <ThemeToggle />
              <TouchableOpacity
                style={[styles.bellBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
                onPress={() => navigation.navigate('Notifications')}
              >
                <Ionicons name="notifications-outline" size={20} color={colors.text} />
                {unreadCount > 0 && (
                  <View style={styles.bellBadge}>
                    <Text style={styles.bellBadgeText}>
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </ImageBackground>

        {/* Temp password warning */}
        {user?.must_change_password && (
          <TouchableOpacity
            style={styles.warningBanner}
            onPress={() => navigation.navigate('Profile')}
          >
            <Ionicons name="shield-outline" size={18} color="#FFFFFF" />
            <Text style={styles.warningText}>
              Temporary password active. Tap here to update your password.
            </Text>
          </TouchableOpacity>
        )}

        {/* Quick Check-in Actions */}
        <View style={styles.quickGrid}>
          <TouchableOpacity
            style={[styles.quickCard, { backgroundColor: '#2563EB' }]}
            onPress={() => navigation.navigate('ScanQR')}
          >
            <Ionicons name="qr-code-outline" size={24} color="#FFFFFF" />
            <Text style={styles.quickTitle}>Scan QR</Text>
            <Text style={styles.quickSub}>Camera check-in</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.quickCard, { backgroundColor: '#059669' }]}
            onPress={() => navigation.navigate('GPSCheckIn')}
          >
            <Ionicons name="location-outline" size={24} color="#FFFFFF" />
            <Text style={styles.quickTitle}>GPS Check-In</Text>
            <Text style={styles.quickSub}>Location verify</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.quickCard, { backgroundColor: '#D97706' }]}
            onPress={() => navigation.navigate('PINCheckIn')}
          >
            <Ionicons name="keypad-outline" size={24} color="#FFFFFF" />
            <Text style={styles.quickTitle}>Enter PIN</Text>
            <Text style={styles.quickSub}>6-digit code</Text>
          </TouchableOpacity>
        </View>

        {/* Active Sessions */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Active Sessions</Text>
          <Text style={[styles.sectionCount, { color: colors.primary }]}>{sessions.length} live</Text>
        </View>

        {loading ? (
          <ActivityIndicator style={{ marginTop: 24 }} color={colors.primary} />
        ) : sessions.length === 0 ? (
          <View style={[styles.emptyCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Ionicons name="calendar-outline" size={32} color={colors.textMuted} />
            <Text style={[styles.emptyTitle, { color: colors.text }]}>No Active Sessions</Text>
            <Text style={[styles.emptySub, { color: colors.textMuted }]}>
              When your instructor starts a session in your group, it will appear here.
            </Text>
          </View>
        ) : (
          <View style={styles.list}>
            {sessions.map((sess) => {
              const methods =
                sess.allowed_methods && sess.allowed_methods.length > 0
                  ? sess.allowed_methods
                  : [sess.attendance_method];

              return (
                <View key={sess.id} style={[styles.sessionCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <View style={styles.groupPill}>
                    <Text style={styles.groupPillText}>{sess.group_name}</Text>
                  </View>
                  <Text style={[styles.sessionTitle, { color: colors.text }]}>{sess.title}</Text>
                  <Text style={[styles.sessionMeta, { color: colors.textMuted }]}>
                    {sess.session_date} • {methods.map((m) => m.replace('_', ' ')).join(', ')}
                  </Text>

                  <View style={styles.actionRow}>
                    {methods.includes('qr_code') && (
                      <TouchableOpacity
                        style={[styles.actionBtn, { backgroundColor: '#2563EB' }]}
                        onPress={() => navigation.navigate('ScanQR')}
                      >
                        <Ionicons name="qr-code-outline" size={14} color="#FFFFFF" />
                        <Text style={styles.actionBtnText}>QR</Text>
                      </TouchableOpacity>
                    )}
                    {methods.includes('gps') && (
                      <TouchableOpacity
                        style={[styles.actionBtn, { backgroundColor: '#059669' }]}
                        onPress={() => navigation.navigate('GPSCheckIn', { sessionId: sess.id })}
                      >
                        <Ionicons name="location-outline" size={14} color="#FFFFFF" />
                        <Text style={styles.actionBtnText}>GPS</Text>
                      </TouchableOpacity>
                    )}
                    {methods.includes('pin') && (
                      <TouchableOpacity
                        style={[styles.actionBtn, { backgroundColor: '#D97706' }]}
                        onPress={() => navigation.navigate('PINCheckIn', { sessionId: sess.id })}
                      >
                        <Ionicons name="keypad-outline" size={14} color="#FFFFFF" />
                        <Text style={styles.actionBtnText}>PIN</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F1F5F9' },
  scroll: { padding: 18, paddingBottom: 32, gap: 16 },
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
    backgroundColor: 'rgba(15, 23, 42, 0.7)',
    borderRadius: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  greetingLight: { fontSize: 12, color: '#CBD5E1', fontWeight: '600' },
  nameLight: { fontSize: 22, fontWeight: '900', color: '#FFFFFF' },
  greeting: { fontSize: 12, color: '#64748B', fontWeight: '600' },
  name: { fontSize: 22, fontWeight: '900', color: '#0F172A' },
  bellBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bellBadge: {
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
  bellBadgeText: { color: '#FFFFFF', fontSize: 10, fontWeight: '800' },
  warningBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#D97706',
    padding: 12,
    borderRadius: 12,
  },
  warningText: { flex: 1, color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  quickGrid: { flexDirection: 'row', gap: 10 },
  quickCard: {
    flex: 1,
    borderRadius: 16,
    padding: 14,
    gap: 4,
  },
  quickTitle: { color: '#FFFFFF', fontSize: 13, fontWeight: '800', marginTop: 4 },
  quickSub: { color: 'rgba(255,255,255,0.85)', fontSize: 10, fontWeight: '600' },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: '#0F172A' },
  sectionCount: { fontSize: 12, fontWeight: '700', color: '#2563EB' },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 6,
  },
  emptyTitle: { fontSize: 15, fontWeight: '800', color: '#0F172A', marginTop: 4 },
  emptySub: { fontSize: 12, color: '#64748B', textAlign: 'center', lineHeight: 18 },
  list: { gap: 12 },
  sessionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 6,
  },
  groupPill: {
    alignSelf: 'flex-start',
    backgroundColor: '#EFF6FF',
    borderColor: '#BFDBFE',
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  groupPillText: { fontSize: 10, fontWeight: '800', color: '#1D4ED8', textTransform: 'uppercase' },
  sessionTitle: { fontSize: 15, fontWeight: '800', color: '#0F172A', marginTop: 2 },
  sessionMeta: { fontSize: 11, color: '#64748B', textTransform: 'capitalize' },
  actionRow: { flexDirection: 'row', gap: 8, marginTop: 8 },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 9,
    borderRadius: 10,
  },
  actionBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
});

