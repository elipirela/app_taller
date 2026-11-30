import React from "react";
import Link from "next/link";
import { Wrench, ArrowLeft } from "lucide-react";
import { MechanicLogoutButton } from "@/components/taller/logout-button";

export default function TallerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Mechanic Header */}
      <header className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Brand */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500 flex items-center justify-center font-bold text-slate-950 shadow-md shadow-amber-500/20">
                <Wrench className="w-5 h-5" />
              </div>
              <div>
                <span className="font-black text-white tracking-tight flex items-center gap-1.5 text-base">
                  AUTOPRO <span className="text-amber-400">PANEL MECÁNICO</span>
                </span>
                <p className="text-[10px] text-slate-400">
                  Operativa de Boxes • Outcome 2 ODD
                </p>
              </div>
            </div>

            {/* Back to Client Web & Logout */}
            <div className="flex items-center gap-2.5">
              <Link
                href="/"
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium text-xs flex items-center gap-1.5 transition-colors border border-slate-700"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Web de Clientes</span>
              </Link>
              <MechanicLogoutButton />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto">
        {children}
      </main>
    </div>
  );
}
