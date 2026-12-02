"use client";

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import jsQR from 'jsqr';
import { api } from '@/lib/api';
import { AttendanceSession } from '@/lib/types';
import {
  QrCode,
  Camera,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  Send,
  RefreshCw,
} from 'lucide-react';

function extractQrToken(rawValue: string): string {
  const trimmed = rawValue.trim();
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
  } catch {
    // Use raw string
  }
  return trimmed;
}

export default function ParticipantScanPage() {
  const [tokenInput, setTokenInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ success: boolean; message: string; data?: any } | null>(null);
  const [gpsCoords, setGpsCoords] = useState<{ latitude?: number; longitude?: number }>({});
  const [activeSessions, setActiveSessions] = useState<AttendanceSession[]>([]);

  const [cameraState, setCameraState] = useState<'idle' | 'starting' | 'active' | 'completed' | 'denied' | 'unsupported'>('idle');
  const [cameraError, setCameraError] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const scanningPausedRef = useRef(false);

  const stopCamera = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  }, []);

  const handleSubmitQr = useCallback(async (tokenVal?: string) => {
    const codeToSubmit = extractQrToken(tokenVal || tokenInput);
    if (!codeToSubmit) {
      return;
    }

    scanningPausedRef.current = true;
    setSubmitting(true);
    setResult(null);

    try {
      const payload: any = {
        qr_token: codeToSubmit,
      };
      if (gpsCoords.latitude && gpsCoords.longitude) {
        payload.latitude = gpsCoords.latitude;
        payload.longitude = gpsCoords.longitude;
      }

      const res: any = await api.post('/attendance/submit/qr/', payload);
      stopCamera();
      setCameraState('completed');
      setResult({
        success: true,
        message: res.message || 'Attendance submitted successfully!',
        data: res.data,
      });
      setTokenInput('');
    } catch (err: any) {
      setResult({
        success: false,
        message: err.message || 'Check-in failed. QR code may be invalid or expired.',
      });
      // Resume scanning after short cooldown so user can re-aim
      setTimeout(() => {
        scanningPausedRef.current = false;
      }, 2000);
    } finally {
      setSubmitting(false);
    }
  }, [tokenInput, gpsCoords]);

  const scanFrame = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (video && canvas && video.readyState === video.HAVE_ENOUGH_DATA && !scanningPausedRef.current) {
      const width = video.videoWidth;
      const height = video.videoHeight;
      if (width > 0 && height > 0) {
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (ctx) {
          ctx.drawImage(video, 0, 0, width, height);
          const imageData = ctx.getImageData(0, 0, width, height);
          const code = jsQR(imageData.data, imageData.width, imageData.height, {
            inversionAttempts: 'dontInvert',
          });
          if (code && code.data) {
            const extracted = extractQrToken(code.data);
            if (extracted) {
              setTokenInput(extracted);
              handleSubmitQr(extracted);
              return;
            }
          }
        }
      }
    }

    rafRef.current = requestAnimationFrame(scanFrame);
  }, [handleSubmitQr]);

  const startCamera = useCallback(async () => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setCameraState('unsupported');
      setCameraError('Camera access requires HTTPS or a supported mobile/desktop browser.');
      return;
    }

    stopCamera();
    scanningPausedRef.current = false;
    setCameraState('starting');
    setCameraError(null);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      });
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraState('active');
      rafRef.current = requestAnimationFrame(scanFrame);
    } catch (err: any) {
      setCameraState('denied');
      setCameraError(
        err?.name === 'NotAllowedError'
          ? 'Camera permission was denied. Tap "Allow Camera" below and grant access in your browser.'
          : err?.message || 'Unable to start camera on this device.'
      );
    }
  }, [scanFrame, stopCamera]);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setGpsCoords({
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
          });
        },
        () => {}
      );
    }

    api.get<any>('/attendance/participant/active-sessions/')
      .then((res) => {
        const list = res.results || res.data || res;
        if (Array.isArray(list)) {
          setActiveSessions(
            list.filter((s) => (s.allowed_methods && s.allowed_methods.length > 0 ? s.allowed_methods.includes('qr_code') : s.attendance_method === 'qr_code'))
          );
        }
      })
      .catch(() => {});

    startCamera();

    return () => {
      stopCamera();
    };
  }, []);

  return (
    <div className="max-w-md mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href="/participant"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Portal</span>
        </Link>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm text-center">
        <div className="w-12 h-12 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center mx-auto mb-3">
          <QrCode className="w-6 h-6" />
        </div>
        <h1 className="text-xl font-black text-slate-900">QR Code Attendance Check-In</h1>
        <p className="text-xs text-slate-500 mt-1">
          Point your camera at the QR code — attendance submits automatically
        </p>

        {/* Live Camera Viewfinder */}
        <div className="mt-5 relative w-full aspect-square bg-slate-950 rounded-2xl overflow-hidden flex flex-col items-center justify-center text-white border-4 border-slate-800">
          <video
            ref={videoRef}
            playsInline
            muted
            autoPlay
            className={`absolute inset-0 w-full h-full object-cover ${
              cameraState === 'active' ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
          />
          <canvas ref={canvasRef} className="hidden" />

          {cameraState === 'active' && (
            <>
              <div className="absolute inset-8 border-2 border-brand-400/90 rounded-xl pointer-events-none shadow-[0_0_0_9999px_rgba(15,23,42,0.45)]" />
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-slate-900/80 text-[11px] font-semibold text-emerald-300 border border-white/10">
                {submitting ? 'Submitting attendance...' : 'Camera active — scanning QR'}
              </div>
            </>
          )}

          {cameraState === 'completed' && (
            <div className="relative z-10 p-6 flex flex-col items-center">
              <CheckCircle2 className="w-12 h-12 text-emerald-400 mb-3" />
              <p className="text-xs font-semibold text-emerald-300">
                Attendance Recorded — Camera Turned Off
              </p>
              <button
                type="button"
                onClick={startCamera}
                className="mt-4 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Scan Again</span>
              </button>
            </div>
          )}

          {cameraState !== 'active' && cameraState !== 'completed' && (
            <div className="relative z-10 p-6 flex flex-col items-center">
              <Camera className="w-10 h-10 text-slate-400 mb-3" />
              <p className="text-xs font-semibold text-slate-200">
                {cameraState === 'starting'
                  ? 'Starting camera...'
                  : 'Camera Access Needed'}
              </p>
              {cameraError && (
                <p className="text-[11px] text-rose-300 mt-1.5 max-w-[240px]">
                  {cameraError}
                </p>
              )}
              {cameraState !== 'starting' && cameraState !== 'unsupported' && (
                <button
                  type="button"
                  onClick={startCamera}
                  className="mt-4 px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Allow Camera</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Status result alert */}
        {result && (
          <div className={`mt-5 p-4 rounded-xl text-xs flex items-start gap-3 text-left ${
            result.success
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-rose-50 text-rose-800 border border-rose-200'
          }`}>
            {result.success ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            )}
            <div className="flex-1">
              <div className="font-bold">{result.success ? 'Attendance Recorded!' : 'Check-in Error'}</div>
              <div className="mt-0.5 text-[11px] leading-relaxed">{result.message}</div>
            </div>
          </div>
        )}

        {/* Manual QR Token Input (fallback for devices without camera) */}
        <div className="mt-6 pt-5 border-t border-slate-100 text-left">
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
            Manual QR Token (Fallback)
          </label>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={tokenInput}
              onChange={(e) => setTokenInput(e.target.value)}
              placeholder="Paste session token UUID..."
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl outline-none font-mono focus:ring-2 focus:ring-brand-500"
            />
            <button
              type="button"
              onClick={() => handleSubmitQr()}
              disabled={submitting || !tokenInput.trim()}
              className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-semibold shadow-sm transition-colors flex items-center gap-1.5 shrink-0 disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{submitting ? 'Sending...' : 'Submit'}</span>
            </button>
          </div>
        </div>

        {/* Quick select active session token */}
        {activeSessions.length > 0 && (
          <div className="mt-4 pt-4 border-t border-slate-100 text-left">
            <span className="text-[10px] uppercase font-bold text-slate-400 block mb-2">
              Active QR Sessions
            </span>
            <div className="space-y-2">
              {activeSessions.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => handleSubmitQr(s.qr_token)}
                  disabled={submitting}
                  className="w-full p-2.5 rounded-xl border border-slate-200 hover:border-brand-500 hover:bg-brand-50/50 flex items-center justify-between text-left transition-all text-xs"
                >
                  <div>
                    <div className="font-bold text-slate-800">{s.title}</div>
                    <div className="text-[10px] text-slate-400">{s.group_name}</div>
                  </div>
                  <span className="text-[11px] font-semibold text-brand-600">Check In &rarr;</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
