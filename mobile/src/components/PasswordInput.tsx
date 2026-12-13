import React, { useState } from 'react';
import {
  StyleSheet,
  TextInput,
  TextInputProps,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../lib/theme-context';

interface PasswordInputProps extends Omit<TextInputProps, 'secureTextEntry'> {
  hasError?: boolean;
}

export function PasswordInput({ style, hasError, ...props }: PasswordInputProps) {
  const [visible, setVisible] = useState(false);
  const { colors } = useTheme();

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.inputBg, borderColor: colors.border },
        hasError && styles.errorBorder,
      ]}
    >
      <TextInput
        {...props}
        secureTextEntry={!visible}
        autoCapitalize="none"
        style={[styles.input, { color: colors.text }, style]}
        placeholderTextColor="#94A3B8"
      />
      <TouchableOpacity
        onPress={() => setVisible((prev) => !prev)}
        style={styles.toggle}
        accessibilityLabel={visible ? 'Hide password' : 'Show password'}
      >
        <Ionicons
          name={visible ? 'eye-off-outline' : 'eye-outline'}
          size={20}
          color="#64748B"
        />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 12,
    paddingHorizontal: 12,
  },
  errorBorder: {
    borderColor: '#E11D48',
  },
  input: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 14,
    color: '#0F172A',
  },
  toggle: {
    paddingLeft: 8,
    paddingVertical: 8,
  },
});

