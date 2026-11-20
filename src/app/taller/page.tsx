"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { KanbanBoard } from "@/components/taller/kanban-board";
import { Sparkles, Loader2 } from "lucide-react";

export default function TallerDashboardPage() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const router = useRouter();

  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await fetch("/api/mechanic/auth");
        const data = await res.json();
        if (data.authenticated) {
          setIsAuthenticated(true);
        } else {
          setIsAuthenticated(false);
          router.push("/taller/login");
        }
      } catch {
        setIsAuthenticated(false);
        router.push("/taller/login");
      }
    }
    checkAuth();
  }, [router]);

  if (isAuthenticated === null) {
    return (
      <div className="py-32 flex flex-col items-center justify-center text-slate-400 gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-amber-400" />
        <p className="text-xs font-medium">Verificando acceso del taller...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800/80">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20 mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>OUTCOME 2 • Operativa de Taller & Notificación WhatsApp</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Panel Operativo de Vehículos
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Mueve los vehículos por las fases del taller en 1 clic. Al pasar a{" "}
            <strong className="text-emerald-400">LISTO</strong>, se dispara la
            notificación automática de WhatsApp al cliente.
          </p>
        </div>
      </div>

      {/* Main Kanban Board */}
      <KanbanBoard />
    </div>
  );
}
