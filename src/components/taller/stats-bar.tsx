"use client";

import React from "react";
import { StoredAppointment } from "@/lib/store/appointments-store";
import { Car, Wrench, CheckCircle2, Zap, Clock } from "lucide-react";

interface StatsBarProps {
  appointments: StoredAppointment[];
}

export function StatsBar({ appointments }: StatsBarProps) {
  const total = appointments.length;
  const inWorkshop = appointments.filter((a) =>
    ["EN_TALLER", "DIAGNOSTICO", "EN_REPARACION"].includes(a.status)
  ).length;
  const ready = appointments.filter((a) => a.status === "LISTO").length;
  const delivered = appointments.filter((a) => a.status === "ENTREGADO").length;

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center shrink-0">
          <Car className="w-5 h-5" />
        </div>
        <div>
          <span className="text-[11px] text-slate-400 block font-medium">Total Vehículos</span>
          <span className="text-xl font-black text-white">{total}</span>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center shrink-0">
          <Wrench className="w-5 h-5" />
        </div>
        <div>
          <span className="text-[11px] text-slate-400 block font-medium">En Taller Activo</span>
          <span className="text-xl font-black text-amber-400">{inWorkshop}</span>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0">
          <CheckCircle2 className="w-5 h-5" />
        </div>
        <div>
          <span className="text-[11px] text-slate-400 block font-medium">Listos para Entrega</span>
          <span className="text-xl font-black text-emerald-400">{ready}</span>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center shrink-0">
          <Zap className="w-5 h-5" />
        </div>
        <div>
          <span className="text-[11px] text-slate-400 block font-medium">Notificación WhatsApp</span>
          <span className="text-xs font-bold text-slate-300 flex items-center gap-1 mt-0.5">
            <Clock className="w-3 h-3 text-emerald-400" /> &lt; 15s automático
          </span>
        </div>
      </div>
    </div>
  );
}
