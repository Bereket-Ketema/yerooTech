import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

const STATUS_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  present: { bg: '#ECFDF5', text: '#047857', border: '#A7F3D0' },
  approved: { bg: '#ECFDF5', text: '#047857', border: '#A7F3D0' },
  active: { bg: '#ECFDF5', text: '#047857', border: '#A7F3D0' },
  late: { bg: '#FFFBEB', text: '#B45309', border: '#FDE68A' },
  pending: { bg: '#FFFBEB', text: '#B45309', border: '#FDE68A' },
  excused: { bg: '#EFF6FF', text: '#1D4ED8', border: '#BFDBFE' },
  absent: { bg: '#FFF1F2', text: '#BE123C', border: '#FECDD3' },
  rejected: { bg: '#FFF1F2', text: '#BE123C', border: '#FECDD3' },
  closed: { bg: '#F1F5F9', text: '#475569', border: '#CBD5E1' },
};

export function StatusBadge({ status }: { status: string }) {
  const key = (status || '').toLowerCase();
  const palette = STATUS_COLORS[key] || {
    bg: '#F1F5F9',
    text: '#475569',
    border: '#CBD5E1',
  };

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: palette.bg, borderColor: palette.border },
      ]}
    >
      <Text style={[styles.text, { color: palette.text }]}>
        {status.replace(/_/g, ' ').toUpperCase()}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
});

