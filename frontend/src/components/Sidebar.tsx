"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import {
  LayoutDashboard,
  Users,
  CalendarCheck,
  QrCode,
  MapPin,
  KeyRound,
  FileBarChart,
  Bell,
  Settings,
  ShieldCheck,
  UserCheck,
  Layers,
  GraduationCap,
  X
} from 'lucide-react';

interface SidebarProps {
  mobileOpen?: boolean;
  onClose?: () => void;
}

export function Sidebar({ mobileOpen = false, onClose }: SidebarProps) {
  const pathname = usePathname();
  const { user } = useAuth();

  if (!user) return null;

  let links = [];

  if (user.role === 'attendance_taker') {
    links = [
      { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
      { name: 'My Groups', href: '/dashboard/groups', icon: Layers },
      { name: 'Attendance Sessions', href: '/dashboard/sessions', icon: CalendarCheck },
      { name: 'Participants', href: '/dashboard/participants', icon: Users },
      { name: 'Reports & Analytics', href: '/dashboard/reports', icon: FileBarChart },
      { name: 'Notifications', href: '/dashboard/notifications', icon: Bell },
      { name: 'Profile & Settings', href: '/dashboard/profile', icon: Settings },
    ];
  } else if (user.role === 'participant') {
    links = [
      { name: 'Portal Home', href: '/participant', icon: LayoutDashboard },
      { name: 'Scan QR Attendance', href: '/participant/scan', icon: QrCode },
      { name: 'GPS Check-in', href: '/participant/gps', icon: MapPin },
      { name: 'PIN Code Entry', href: '/participant/pin', icon: KeyRound },
      { name: 'My Enrolled Groups', href: '/participant/groups', icon: GraduationCap },
      { name: 'Attendance History', href: '/participant/history', icon: CalendarCheck },
      { name: 'Notifications', href: '/participant/notifications', icon: Bell },
      { name: 'Profile & Badge', href: '/participant/profile', icon: Settings },
    ];
  } else if (user.role === 'platform_admin') {
    links = [
      { name: 'Admin Overview', href: '/admin', icon: LayoutDashboard },
      { name: 'Pending Approvals', href: '/admin/pending', icon: UserCheck },
      { name: 'User Management', href: '/admin/users', icon: ShieldCheck },
      { name: 'Notifications', href: '/admin/notifications', icon: Bell },
    ];
  }

  const navContent = (
    <div className="flex flex-col justify-between h-full py-6">
      <div className="px-4">
        <div className="mb-4 px-3 flex items-center justify-between">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            {user.role === 'attendance_taker'
              ? 'Taker Workspace'
              : user.role === 'participant'
              ? 'Participant Portal'
              : 'Administration'}
          </p>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation menu"
              className="md:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        <nav className="space-y-1">
          {links.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => onClose?.()}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-brand-50 text-brand-700 font-semibold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-brand-600' : 'text-slate-400'}`} />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="px-6 pt-4 border-t border-slate-100">
        <div className="bg-slate-50 rounded-xl p-3 border border-slate-200">
          <p className="text-xs font-semibold text-slate-800 truncate">{user.full_name}</p>
          <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 bg-white border-r border-slate-200 min-h-[calc(100vh-4rem)] flex-col shrink-0">
        {navContent}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={onClose}
          />
          <aside className="relative w-72 max-w-[85vw] bg-white h-full shadow-2xl border-r border-slate-200 z-10 overflow-y-auto">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}

