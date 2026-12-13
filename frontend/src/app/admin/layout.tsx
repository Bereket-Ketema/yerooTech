"use client";

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { Navbar } from '@/components/Navbar';
import { Sidebar } from '@/components/Sidebar';
import { LoadingSpinner } from '@/components/EmptyState';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    } else if (!loading && user && user.role !== 'platform_admin') {
      alert('Access Denied. Platform administrator permissions required.');
      router.push(user.role === 'participant' ? '/participant' : '/dashboard');
    }
  }, [user, loading, router]);

  if (loading || !user || user.role !== 'platform_admin') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <LoadingSpinner text="Authenticating platform administrator credentials..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 flex flex-col">
      <Navbar onMenuClick={() => setMobileMenuOpen(true)} />
      <div className="flex flex-1 min-w-0 relative">
        <Sidebar mobileOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />
        <main className="flex-1 min-w-0 relative">
          <div
            className="h-32 sm:h-40 w-full bg-cover bg-center relative"
            style={{ backgroundImage: "url('/images/team-meeting.jpg')" }}
          >
            <div className="absolute inset-0 bg-gradient-to-b from-slate-950/45 via-slate-100/85 to-slate-100 dark:from-slate-950/60 dark:via-slate-950/85 dark:to-slate-950" />
          </div>
          <div className="-mt-20 sm:-mt-24 relative z-10 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

