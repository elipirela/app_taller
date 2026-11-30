"use client";

import React from "react";
import Link from "next/link";
import { Wrench, Phone, ShieldCheck, Clock } from "lucide-react";

export function Header() {
  return (
    <header className="sticky top-0 z-50 bg-slate-900/95 backdrop-blur border-b border-slate-800 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-amber-500 to-orange-600 flex items-center justify-center shadow-lg shadow-orange-500/20 group-hover:scale-105 transition-transform">
              <Wrench className="w-6 h-6 text-slate-950 font-bold" />
            </div>
            <div>
              <span className="text-xl font-black tracking-tight text-white flex items-center gap-1.5">
                AUTOPRO <span className="text-amber-400">TALLER</span>
              </span>
              <p className="text-xs text-slate-400 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 inline" />
                Mecánica de Precisión & IA
              </p>
            </div>
          </Link>

          {/* Quick Info Badges */}
          <div className="flex items-center gap-4 text-xs text-slate-300">
            <div className="hidden lg:flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-400" />
              <span>Lun - Vie: 08:30 - 18:30 | Sáb: 08:30 - 13:00</span>
            </div>

            <Link
              href="/taller"
              className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-500/20 to-orange-500/20 border border-amber-500/40 text-amber-300 font-bold text-xs hover:bg-amber-500/30 transition-all flex items-center gap-2 shadow-sm"
            >
              <Wrench className="w-3.5 h-3.5" />
              <span>Panel Mecánicos (Kanban)</span>
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
