"use client";

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { Navbar } from '@/components/Navbar';
import { Sidebar } from '@/components/Sidebar';
import { LoadingSpinner } from '@/components/EmptyState';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  QrCode,
  MapPin,
  KeyRound,
  GraduationCap,
  CalendarCheck,
  User as UserIcon,
  ShieldAlert
} from 'lucide-react';

export default function ParticipantLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <LoadingSpinner text="Connecting to participant portal..." />
      </div>
    );
  }

  const mobileNav = [
    { name: 'Home', href: '/participant', icon: LayoutDashboard },
    { name: 'Scan QR', href: '/participant/scan', icon: QrCode },
    { name: 'GPS', href: '/participant/gps', icon: MapPin },
    { name: 'PIN', href: '/participant/pin', icon: KeyRound },
    { name: 'History', href: '/participant/history', icon: CalendarCheck },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col pb-20 md:pb-0">
      <Navbar onMenuClick={() => setMobileMenuOpen(true)} />
      {user.must_change_password && (
        <div className="bg-amber-500 text-white px-4 py-2 text-xs font-medium flex flex-wrap items-center justify-center gap-2 shadow-inner">
          <ShieldAlert className="w-4 h-4 shrink-0" />
          <span>
            You are using a temporary password created by your instructor. Please update your password for security.
          </span>
          <Link
            href="/participant/profile#password"
            className="underline font-bold hover:text-amber-100"
          >
            Change Password &rarr;
          </Link>
        </div>
      )}
      <div className="flex flex-1 min-w-0 relative">
        <Sidebar mobileOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />
        <main className="flex-1 min-w-0 relative">
          <div
            className="h-28 sm:h-36 w-full bg-cover bg-center relative"
            style={{ backgroundImage: "url('/images/campus-hall.jpg')" }}
          >
            <div className="absolute inset-0 bg-gradient-to-b from-slate-950/45 via-slate-100/85 to-slate-100 dark:from-slate-950/60 dark:via-slate-950/85 dark:to-slate-950" />
          </div>
          <div className="-mt-16 sm:-mt-20 relative z-10 p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto w-full">
            {children}
          </div>
        </main>
      </div>

      {/* Mobile-First Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-white border-t border-slate-200 z-40 px-2 flex items-center justify-around shadow-lg">
        {mobileNav.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center py-1 px-2 rounded-lg text-[10px] font-semibold transition-colors ${
                isActive ? 'text-brand-600' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <Icon className={`w-5 h-5 mb-0.5 ${isActive ? 'text-brand-600' : 'text-slate-400'}`} />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

