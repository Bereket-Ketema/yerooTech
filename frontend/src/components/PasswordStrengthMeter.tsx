"use client";

import React from 'react';
import { Check, X } from 'lucide-react';

interface PasswordStrengthMeterProps {
  password: string;
}

export function getPasswordStrength(password: string) {
  const checks = [
    { label: '8+ characters', met: password.length >= 8 },
    { label: 'Uppercase', met: /[A-Z]/.test(password) },
    { label: 'Lowercase', met: /[a-z]/.test(password) },
    { label: 'Number', met: /\d/.test(password) },
    { label: 'Symbol', met: /[^A-Za-z0-9]/.test(password) },
  ];

  const score = checks.filter((c) => c.met).length;

  let level: 'Low' | 'Medium' | 'High' = 'Low';
  let segments = 1;
  let barClass = 'bg-rose-500';
  let textClass = 'text-rose-600';

  if (password.length >= 8 && score >= 5) {
    level = 'High';
    segments = 3;
    barClass = 'bg-emerald-500';
    textClass = 'text-emerald-600';
  } else if (password.length >= 8 && score >= 3) {
    level = 'Medium';
    segments = 2;
    barClass = 'bg-amber-500';
    textClass = 'text-amber-600';
  }

  return { checks, score, level, segments, barClass, textClass };
}

export function PasswordStrengthMeter({ password }: PasswordStrengthMeterProps) {
  if (!password) return null;

  const { checks, level, segments, barClass, textClass } = getPasswordStrength(password);

  return (
    <div className="mt-2 space-y-2">
      <div className="flex items-center justify-between text-[11px]">
        <span className="text-slate-500 font-medium">Password strength</span>
        <span className={`font-bold ${textClass}`}>{level}</span>
      </div>

      <div className="grid grid-cols-3 gap-1.5">
        {[1, 2, 3].map((idx) => (
          <div
            key={idx}
            className={`h-1.5 rounded-full transition-colors ${
              idx <= segments ? barClass : 'bg-slate-200'
            }`}
          />
        ))}
      </div>

      <div className="flex flex-wrap gap-x-3 gap-y-1 pt-0.5">
        {checks.map((item) => (
          <span
            key={item.label}
            className={`inline-flex items-center gap-1 text-[10px] font-medium ${
              item.met ? 'text-emerald-600' : 'text-slate-400'
            }`}
          >
            {item.met ? (
              <Check className="w-3 h-3 shrink-0" />
            ) : (
              <X className="w-3 h-3 shrink-0" />
            )}
            <span>{item.label}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

