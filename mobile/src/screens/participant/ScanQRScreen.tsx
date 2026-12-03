import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../lib/api';

function extractQrToken(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  try {
    if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
      const url = new URL(trimmed);
      return (
        url.searchParams.get('qr_token') ||
        url.searchParams.get('token') ||
        url.pathname.split('/').filter(Boolean).pop() ||
        trimmed
      );
    }
    if (trimmed.startsWith('{')) {
      const parsed = JSON.parse(trimmed);
      return parsed.qr_token || parsed.token || trimmed;
    }
  } catch {}
  return trimmed;
}

export function ScanQRScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [cameraActive, setCameraActive] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [manualToken, setManualToken] = useState('');
  const [coords, setCoords] = useState<{ latitude?: number; longitude?: number }>({});
  const [result, setResult] = useState<{ success: boolean; message: string } | null>(null);

  useEffect(() => {
    (async () => {
      if (!permission?.granted) {
        await requestPermission();
      }
      try {
        const locPerm = await Location.requestForegroundPermissionsAsync();
        if (locPerm.status === 'granted') {
          const pos = await Location.getCurrentPositionAsync({});
          setCoords({ latitude: pos.coords.latitude, longitude: pos.coords.longitude });
        }
      } catch {}
    })();
  }, []);

  const submitToken = async (rawValue: string) => {
    const token = extractQrToken(rawValue);
    if (!token || submitting) return;

    setSubmitting(true);
    setResult(null);
    setCameraActive(false); // Turn off camera immediately upon scan

    try {
      const payload: any = { qr_token: token };
      if (coords.latitude && coords.longitude) {
        payload.latitude = coords.latitude;
        payload.longitude = coords.longitude;
      }
      const res: any = await api.post('/attendance/submit/qr/', payload);
      setResult({
        success: true,
        message: res.message || 'Attendance recorded successfully!',
      });
      setManualToken('');
    } catch (err: any) {
      setResult({
        success: false,
        message: err?.message || 'Check-in failed. QR code may be invalid or expired.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>QR Code Check-In</Text>
        <Text style={styles.subtitle}>
          Point your camera at the session QR code — attendance submits automatically
        </Text>

        {/* Camera Box */}
        <View style={styles.cameraBox}>
          {!permission ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : !permission.granted ? (
            <View style={styles.centerBox}>
              <Ionicons name="camera-outline" size={40} color="#94A3B8" />
              <Text style={styles.camTitle}>Camera Access Needed</Text>
              <Text style={styles.camSub}>Allow camera access to scan session QR codes</Text>
              <TouchableOpacity style={styles.allowBtn} onPress={requestPermission}>
                <Text style={styles.allowBtnText}>Allow Camera</Text>
              </TouchableOpacity>
            </View>
          ) : cameraActive ? (
            <>
              <CameraView
                style={StyleSheet.absoluteFill}
                facing="back"
                barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
                onBarcodeScanned={({ data }) => {
                  if (data && !submitting) {
                    submitToken(data);
                  }
                }}
              />
              <View style={styles.reticle} />
              <View style={styles.statusPill}>
                <Text style={styles.statusPillText}>Camera active — scanning QR</Text>
              </View>
            </>
          ) : (
            <View style={styles.centerBox}>
              <Ionicons
                name={result?.success ? 'checkmark-circle' : 'camera-outline'}
                size={44}
                color={result?.success ? '#34D399' : '#94A3B8'}
              />
              <Text style={styles.camTitle}>
                {submitting
                  ? 'Submitting attendance...'
                  : result?.success
                  ? 'Attendance Recorded — Camera Off'
                  : 'Camera Paused'}
              </Text>
              {!submitting && (
                <TouchableOpacity
                  style={styles.rescanBtn}
                  onPress={() => {
                    setResult(null);
                    setCameraActive(true);
                  }}
                >
                  <Ionicons name="refresh" size={16} color="#FFFFFF" />
                  <Text style={styles.rescanBtnText}>Scan Again</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>

        {result && (
          <View style={[styles.alert, result.success ? styles.alertOk : styles.alertErr]}>
            <Ionicons
              name={result.success ? 'checkmark-circle' : 'alert-circle'}
              size={20}
              color={result.success ? '#047857' : '#BE123C'}
            />
            <Text style={[styles.alertText, { color: result.success ? '#047857' : '#BE123C' }]}>
              {result.message}
            </Text>
          </View>
        )}

        {/* Manual Fallback */}
        <View style={styles.card}>
          <Text style={styles.label}>MANUAL QR TOKEN (FALLBACK)</Text>
          <View style={styles.row}>
            <TextInput
              value={manualToken}
              onChangeText={setManualToken}
              placeholder="Paste QR token UUID..."
              placeholderTextColor="#94A3B8"
              autoCapitalize="none"
              style={styles.input}
            />
            <TouchableOpacity
              style={[styles.submitBtn, (!manualToken.trim() || submitting) && styles.disabled]}
              disabled={!manualToken.trim() || submitting}
              onPress={() => submitToken(manualToken)}
            >
              <Text style={styles.submitBtnText}>Submit</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F8FAFC' },
  scroll: { padding: 18, gap: 14 },
  title: { fontSize: 22, fontWeight: '900', color: '#0F172A' },
  subtitle: { fontSize: 12, color: '#64748B' },
  cameraBox: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: '#0F172A',
    borderWidth: 3,
    borderColor: '#1E293B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerBox: { alignItems: 'center', padding: 24, gap: 10 },
  camTitle: { color: '#F8FAFC', fontSize: 14, fontWeight: '700', textAlign: 'center' },
  camSub: { color: '#94A3B8', fontSize: 12, textAlign: 'center' },
  allowBtn: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 12,
    marginTop: 6,
  },
  allowBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  rescanBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#334155',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    marginTop: 6,
  },
  rescanBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 12 },
  reticle: {
    width: '65%',
    height: '65%',
    borderWidth: 2,
    borderColor: '#60A5FA',
    borderRadius: 16,
  },
  statusPill: {
    position: 'absolute',
    bottom: 14,
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
  },
  statusPillText: { color: '#6EE7B7', fontSize: 11, fontWeight: '700' },
  alert: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  alertOk: { backgroundColor: '#ECFDF5', borderColor: '#A7F3D0' },
  alertErr: { backgroundColor: '#FFF1F2', borderColor: '#FECDD3' },
  alertText: { flex: 1, fontSize: 12, fontWeight: '700' },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 10,
  },
  label: { fontSize: 11, fontWeight: '700', color: '#475569' },
  row: { flexDirection: 'row', gap: 8 },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    color: '#0F172A',
  },
  submitBtn: {
    backgroundColor: '#2563EB',
    borderRadius: 10,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  disabled: { opacity: 0.5 },
  submitBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
});
