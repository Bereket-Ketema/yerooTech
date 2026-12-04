import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export function getPasswordStrength(password: string) {
  const checks = [
    { label: '8+ chars', met: password.length >= 8 },
    { label: 'Uppercase', met: /[A-Z]/.test(password) },
    { label: 'Lowercase', met: /[a-z]/.test(password) },
    { label: 'Number', met: /\d/.test(password) },
    { label: 'Symbol', met: /[^A-Za-z0-9]/.test(password) },
  ];

  const score = checks.filter((c) => c.met).length;

  let level: 'Low' | 'Medium' | 'High' = 'Low';
  let segments = 1;
  let color = '#E11D48';

  if (password.length >= 8 && score >= 5) {
    level = 'High';
    segments = 3;
    color = '#059669';
  } else if (password.length >= 8 && score >= 3) {
    level = 'Medium';
    segments = 2;
    color = '#D97706';
  }

  return { checks, level, segments, color };
}

export function PasswordStrengthMeter({ password }: { password: string }) {
  if (!password) return null;

  const { checks, level, segments, color } = getPasswordStrength(password);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.label}>Password strength</Text>
        <Text style={[styles.level, { color }]}>{level}</Text>
      </View>

      <View style={styles.bars}>
        {[1, 2, 3].map((idx) => (
          <View
            key={idx}
            style={[
              styles.bar,
              { backgroundColor: idx <= segments ? color : '#E2E8F0' },
            ]}
          />
        ))}
      </View>

      <View style={styles.checks}>
        {checks.map((item) => (
          <View key={item.label} style={styles.checkItem}>
            <Ionicons
              name={item.met ? 'checkmark-circle' : 'close-circle-outline'}
              size={13}
              color={item.met ? '#059669' : '#94A3B8'}
            />
            <Text style={[styles.checkText, item.met && styles.checkTextMet]}>
              {item.label}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 8,
    gap: 6,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '600',
  },
  level: {
    fontSize: 11,
    fontWeight: '800',
  },
  bars: {
    flexDirection: 'row',
    gap: 6,
  },
  bar: {
    flex: 1,
    height: 5,
    borderRadius: 999,
  },
  checks: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 2,
  },
  checkItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  checkText: {
    fontSize: 10,
    color: '#94A3B8',
    fontWeight: '500',
  },
  checkTextMet: {
    color: '#059669',
  },
});

