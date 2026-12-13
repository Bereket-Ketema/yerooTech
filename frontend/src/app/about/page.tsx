"use client";

import React from 'react';
import Link from 'next/link';
import { PublicNavbar } from '@/components/PublicNavbar';
import { PublicFooter } from '@/components/PublicFooter';
import { SectionCurve } from '@/components/SectionCurve';
import { ShieldCheck, Users, Globe, ArrowRight, CheckCircle2, Camera, Code2, Smartphone } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 flex flex-col">
      <PublicNavbar />

      {/* Banner with Sweeping Curve */}
      <section className="relative overflow-hidden bg-slate-950 text-white pt-20">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-35"
          style={{ backgroundImage: "url('/images/campus-hall.jpg')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/95 via-slate-900/85 to-brand-900/75" />

        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-12 pb-12">
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight max-w-3xl">
            Modernizing Attendance for Campuses, Classrooms &amp; Organizations
          </h1>
          <p className="mt-4 text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
            YerooTech was built to eliminate manual roll-call delays, paper errors, and proxy sign-ins—giving instructors and administrators instant visibility across web and mobile.
          </p>
        </div>
        <SectionCurve fillClassName="fill-slate-100 dark:fill-slate-950 relative z-10" />
      </section>

      {/* Creator / Product Owner Card */}
      <section className="pt-14 px-4 sm:px-6 lg:px-12 max-w-6xl mx-auto w-full">
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8 sm:p-10 shadow-sm flex flex-col md:flex-row items-center gap-8">
          {/* Photo Placeholder */}
          <div className="w-40 h-40 sm:w-48 sm:h-48 rounded-2xl bg-gradient-to-br from-brand-600 to-indigo-700 text-white flex flex-col items-center justify-center shrink-0 shadow-lg border-4 border-white/20">
            <span className="text-4xl font-black tracking-tight">BK</span>
            <div className="mt-2 flex items-center gap-1 text-[10px] font-semibold text-indigo-100 bg-black/20 px-2.5 py-1 rounded-full">
              <Camera className="w-3 h-3" />
              <span>Photo Placeholder</span>
            </div>
          </div>

          <div className="space-y-3 text-center md:text-left">
            <span className="inline-block text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-300">
              Founder &amp; SaaS Product Owner
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
              Bereket Ketema
            </h2>
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              Full-Stack Developer &amp; Mobile App-Focused Developer
            </p>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-2xl">
              Passionate about crafting reliable, mobile-first software for schools, universities, and modern organizations. Architecting YerooTech across Django REST, Next.js, and React Native to make attendance effortless and verifiable.
            </p>
            <div className="flex flex-wrap justify-center md:justify-start gap-2.5 pt-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-50 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300 text-xs font-semibold">
                <Code2 className="w-3.5 h-3.5" /> Full-Stack Engineering
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
                <Smartphone className="w-3.5 h-3.5" /> Mobile App Development
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Values */}
      <section className="py-14 px-4 sm:px-6 lg:px-12 max-w-6xl mx-auto w-full space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: ShieldCheck,
              title: 'Verified Integrity',
              desc: 'Expiring QR tokens, GPS geofences, and audit-logged manual adjustments keep every attendance record trustworthy.',
            },
            {
              icon: Users,
              title: 'Built for Every Role',
              desc: 'Dedicated portals for Platform Admins, Attendance Takers, and Students on both Web and React Native mobile.',
            },
            {
              icon: Globe,
              title: 'Multi-Tenant Scale',
              desc: 'Schools, departments, and corporate teams operate independently with isolated groups, rosters, and reports.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm"
              >
                <div className="w-11 h-11 rounded-xl bg-brand-50 dark:bg-brand-900/30 text-brand-600 dark:text-brand-300 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">{item.title}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>

        {/* Highlights + Image */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden grid grid-cols-1 lg:grid-cols-2 shadow-sm">
          <div className="p-8 sm:p-10 flex flex-col justify-center space-y-4">
            <h2 className="text-2xl font-black text-slate-900 dark:text-white">
              Why Organizations Choose YerooTech
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Whether you manage 30 students in a lab or 2,000 attendees at a summit, YerooTech adapts to your workflow.
            </p>
            <ul className="space-y-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 pt-1">
              {[
                'Combine QR, PIN, GPS, and Manual check-in in a single session',
                'Self-registration with group code or teacher-created student accounts',
                'Real-time notifications for session starts and check-ins',
                'Session-filtered CSV, Excel (.xlsx), and PDF exports',
              ].map((point) => (
                <li key={point} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
            <div className="pt-4">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold shadow-sm transition-colors"
              >
                <span>Create Your Workspace</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
          <div className="min-h-[260px] relative">
            <img
              src="/images/hero-attendance.jpg"
              alt="Classroom attendance check-in"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
