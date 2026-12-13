"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Globe } from 'lucide-react';

export function PublicFooter() {
  const pathname = usePathname();
  const isAboutPage = pathname === '/about';

  return (
    <footer className="bg-slate-950 text-slate-400 border-t border-slate-800 py-12 px-4 sm:px-6 lg:px-12 mt-auto">
      <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-8 border-b border-slate-800">
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-white font-black text-lg">
            <span className="w-8 h-8 rounded-lg bg-brand-600 text-white flex items-center justify-center text-sm">
              Y
            </span>
            <span>YerooTech</span>
          </div>
          <p className="text-xs leading-relaxed text-slate-400">
            Smart multi-tenant attendance platform built for universities, schools, corporate teams, and conferences.
          </p>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">Platform</h4>
          <ul className="space-y-2 text-xs">
            <li><Link href="/" className="hover:text-white transition-colors">Home</Link></li>
            <li><Link href="/about" className="hover:text-white transition-colors">About Us</Link></li>
            <li><Link href="/contact" className="hover:text-white transition-colors">Contact Us</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">Portals</h4>
          <ul className="space-y-2 text-xs">
            <li><Link href="/login" className="hover:text-white transition-colors">Sign In</Link></li>
            <li><Link href="/register" className="hover:text-white transition-colors">Attendance Taker Signup</Link></li>
            <li><Link href="/register/participant" className="hover:text-white transition-colors">Participant / Student Signup</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">Connect With Bereket</h4>
          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href="https://bekishet.vercel.app"
              target="_blank"
              rel="noreferrer"
              title="Portfolio (bekishet.vercel.app)"
              aria-label="Portfolio"
              className="w-9 h-9 rounded-lg bg-slate-800/80 border border-slate-700 hover:border-brand-500 hover:bg-slate-800 flex items-center justify-center transition-colors"
            >
              <Globe className="w-4 h-4 text-[#10B981]" />
            </a>
            <a
              href="https://youtube.com/@bekisheTech"
              target="_blank"
              rel="noreferrer"
              title="YouTube (@bekisheTech)"
              aria-label="YouTube"
              className="w-9 h-9 rounded-lg bg-slate-800/80 border border-slate-700 hover:border-brand-500 hover:bg-slate-800 flex items-center justify-center transition-colors"
            >
              <svg className="w-4 h-4 text-[#EF4444] fill-current" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
              </svg>
            </a>
            {!isAboutPage ? (
              <a
                href="https://t.me/pytutors"
                target="_blank"
                rel="noreferrer"
                title="Telegram (@pytutors)"
                aria-label="Telegram @pytutors"
                className="w-9 h-9 rounded-lg bg-slate-800/80 border border-slate-700 hover:border-brand-500 hover:bg-slate-800 flex items-center justify-center transition-colors"
              >
                <svg className="w-4 h-4 text-sky-400 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
                </svg>
              </a>
            ) : (
              <a
                href="https://t.me/bekishetTech"
                target="_blank"
                rel="noreferrer"
                title="Private Telegram (@bekishetTech)"
                aria-label="Private Telegram @bekishetTech"
                className="w-9 h-9 rounded-lg bg-slate-800/80 border border-slate-700 hover:border-brand-500 hover:bg-slate-800 flex items-center justify-center transition-colors"
              >
                <svg className="w-4 h-4 text-sky-400 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
                </svg>
              </a>
            )}
            <a
              href="https://github.com/bereket-ketema"
              target="_blank"
              rel="noreferrer"
              title="GitHub (bereket-ketema)"
              aria-label="GitHub"
              className="w-9 h-9 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-600 hover:bg-slate-800 flex items-center justify-center transition-colors"
            >
              <svg className="w-4 h-4 text-slate-200 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.017C22 6.484 17.522 2 12 2z" />
              </svg>
            </a>
            <a
              href="https://www.linkedin.com/in/bereket-ketema-017810395/"
              target="_blank"
              rel="noreferrer"
              title="LinkedIn (Bereket Ketema)"
              aria-label="LinkedIn"
              className="w-9 h-9 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-600 hover:bg-slate-800 flex items-center justify-center transition-colors"
            >
              <svg className="w-4 h-4 text-blue-400 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
              </svg>
            </a>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
        <p>&copy; {new Date().getFullYear()} YerooTech by Bereket Ketema. All rights reserved.</p>
        <p>Adama, Bole • Schools, Universities &amp; Modern Teams</p>
      </div>
    </footer>
  );
}
