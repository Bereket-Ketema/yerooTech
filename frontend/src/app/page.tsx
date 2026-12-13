"use client";

import React from 'react';
import Link from 'next/link';
import { PublicNavbar } from '@/components/PublicNavbar';
import { PublicFooter } from '@/components/PublicFooter';
import { SectionCurve } from '@/components/SectionCurve';
import {
  QrCode,
  MapPin,
  KeyRound,
  Users,
  BarChart3,
  ArrowRight,
  Smartphone,
  Building2,
  GraduationCap,
  Briefcase,
  Layers,
  Zap,
  CheckCircle2,
} from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 flex flex-col">
      <PublicNavbar />

      {/* Hero Section (Unified with About & Contact Hero Background + Sweeping Curve) */}
      <section className="relative overflow-hidden bg-slate-950 text-white pt-16 sm:pt-24">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-35"
          style={{ backgroundImage: "url('/images/hero-attendance.jpg')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/95 via-slate-900/85 to-brand-900/75" />

        <div className="relative z-10 pb-12 sm:pb-16 px-4 sm:px-6 lg:px-12 max-w-7xl mx-auto">
          <div className="max-w-3xl">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight text-white">
              Smart Attendance for{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 via-sky-300 to-emerald-300">
                Schools, Teams &amp; Meetings
              </span>
            </h1>

            <p className="mt-6 text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
              Replace paper sign-in sheets with expiring QR codes, GPS geofencing, temporary 6-digit PINs, and real-time analytics across web and mobile.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                href="/register"
                className="px-6 py-3.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold text-sm shadow-lg shadow-brand-600/30 transition-all flex items-center gap-2"
              >
                <span>Start as Attendance Taker</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                href="/register/participant"
                className="px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 text-white font-semibold text-sm transition-all flex items-center gap-2"
              >
                <Smartphone className="w-4 h-4 text-emerald-300" />
                <span>Join as Participant</span>
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-3 gap-4 max-w-lg pt-8 border-t border-white/15">
              <div>
                <div className="text-2xl font-black text-white">4+</div>
                <div className="text-xs text-slate-400">Check-in Modes</div>
              </div>
              <div>
                <div className="text-2xl font-black text-white">Real-Time</div>
                <div className="text-xs text-slate-400">Live Roster Sync</div>
              </div>
              <div>
                <div className="text-2xl font-black text-white">CSV / PDF</div>
                <div className="text-xs text-slate-400">Instant Reports</div>
              </div>
            </div>
          </div>
        </div>
        <SectionCurve fillClassName="fill-slate-100 dark:fill-slate-950 relative z-10" />
      </section>

      {/* Core Methods */}
      <section className="py-16 px-4 sm:px-6 lg:px-12 max-w-7xl mx-auto w-full">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            Mix &amp; Match Attendance Methods Per Session
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Enable one method or combine QR, PIN, GPS, and Manual roster in the same live session.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              icon: QrCode,
              title: 'Dynamic QR Codes',
              desc: 'Expiring session QR codes scanned directly from student phones with instant auto-submit.',
              badge: 'Anti-Proxy',
              color: 'bg-brand-50 text-brand-600 dark:bg-brand-900/30 dark:text-brand-300',
            },
            {
              icon: MapPin,
              title: 'GPS Geofencing',
              desc: 'Verify attendees are physically inside your lecture hall, lab, or meeting perimeter.',
              badge: 'Location Verified',
              color: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-300',
            },
            {
              icon: KeyRound,
              title: 'Temporary PINs',
              desc: '6-digit session PINs for rapid check-in on any device when cameras are unavailable.',
              badge: 'Zero Friction',
              color: 'bg-amber-50 text-amber-600 dark:bg-amber-900/30 dark:text-amber-300',
            },
            {
              icon: Users,
              title: 'Manual & Bulk Roster',
              desc: 'Mark individuals or entire classes in one tap, or onboard students with temporary passwords.',
              badge: 'Full Control',
              color: 'bg-purple-50 text-purple-600 dark:bg-purple-900/30 dark:text-purple-300',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm hover:shadow-md transition-all"
              >
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${item.color}`}>
                  <Icon className="w-6 h-6" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {item.badge}
                </span>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mt-1">{item.title}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Impressive 3-Step Workflow Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-12 max-w-7xl mx-auto w-full">
        <div className="relative rounded-3xl overflow-hidden bg-slate-950 text-white border border-slate-800 shadow-xl">
          <div
            className="absolute inset-0 bg-cover bg-center opacity-25"
            style={{ backgroundImage: "url('/images/campus-hall.jpg')" }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/95 via-slate-900/90 to-indigo-950/85" />

          <div className="relative z-10 p-8 sm:p-12 lg:p-14 space-y-10">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-300 mb-2">
                  <Zap className="w-4 h-4" />
                  <span>From Setup to Insight in Seconds</span>
                </div>
                <h2 className="text-3xl sm:text-4xl font-black tracking-tight">
                  How YerooTech Works Across Web &amp; Mobile
                </h2>
              </div>
              <Link
                href="/register"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-slate-900 text-xs font-bold hover:bg-slate-100 transition-colors self-start lg:self-auto"
              >
                <span>Launch Free Workspace</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  step: '01',
                  icon: Layers,
                  title: 'Create Groups & Onboard',
                  desc: 'Generate an 8-character invite code for students to self-register, or create student accounts directly with temporary passwords.',
                },
                {
                  step: '02',
                  icon: QrCode,
                  title: 'Run Live Multi-Method Sessions',
                  desc: 'Start a session with QR, PIN, GPS, or all combined. Students check in from their phone camera or browser in under 3 seconds.',
                },
                {
                  step: '03',
                  icon: CheckCircle2,
                  title: 'Track & Export Per Session',
                  desc: 'Watch live arrival counts update, override statuses when needed, and export CSV, Excel, or PDF reports filtered by session.',
                },
              ].map((s) => {
                const Icon = s.icon;
                return (
                  <div
                    key={s.step}
                    className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-6 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black tracking-widest text-indigo-300">
                        STEP {s.step}
                      </span>
                      <Icon className="w-5 h-5 text-emerald-300" />
                    </div>
                    <h3 className="text-lg font-bold text-white">{s.title}</h3>
                    <p className="text-xs text-slate-300 leading-relaxed">{s.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Visual Showcase: Schools & Meetings */}
      <section className="py-16 px-4 sm:px-6 lg:px-12 bg-white dark:bg-slate-900 border-y border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          <div className="relative rounded-2xl overflow-hidden shadow-lg border border-slate-200 dark:border-slate-700 aspect-video">
            <img
              src="/images/team-meeting.jpg"
              alt="Modern team meeting attendance"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent flex items-end p-6">
              <div className="text-white">
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                  Corporate &amp; Workshops
                </span>
                <h3 className="text-xl font-black mt-0.5">Built for Meetings, Seminars &amp; Teams</h3>
              </div>
            </div>
          </div>

          <div className="space-y-5">
            <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">
              One Workspace for Admins, Instructors &amp; Students
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Every organization gets its own isolated workspace with group invite codes, multi-method attendance sessions, instant notifications, and exportable CSV, Excel, and PDF reports.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {[
                { icon: GraduationCap, label: 'Universities & Schools' },
                { icon: Briefcase, label: 'Corporate & Standups' },
                { icon: Building2, label: 'Conferences & Events' },
                { icon: BarChart3, label: 'Session-Level Exports' },
              ].map((row) => {
                const Icon = row.icon;
                return (
                  <div
                    key={row.label}
                    className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200"
                  >
                    <Icon className="w-4 h-4 text-brand-600 shrink-0" />
                    <span>{row.label}</span>
                  </div>
                );
              })}
            </div>

            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                href="/about"
                className="px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold hover:opacity-90 transition-opacity"
              >
                Learn About Us
              </Link>
              <Link
                href="/contact"
                className="px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                Contact Our Team
              </Link>
            </div>
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
