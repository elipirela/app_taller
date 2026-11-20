"use client";

import React from "react";
import { StoredAppointment } from "@/lib/store/appointments-store";
import { formatCurrency } from "@/lib/utils";
import type { AppointmentStatus } from "@/lib/types";
import {
  Car,
  Wrench,
  Clock,
  Phone,
  User,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Sparkles,
  MessageSquare,
} from "lucide-react";

interface VehicleCardProps {
  appointment: StoredAppointment;
  onAdvance: (appointment: StoredAppointment) => void;
  onRevert?: (appointment: StoredAppointment) => void;
  isLoading?: boolean;
}

const NEXT_STAGE_CONFIG: Record<
  AppointmentStatus,
  { nextStatus: AppointmentStatus; label: string; color: string } | null
> = {
  AGENDADO: {
    nextStatus: "EN_TALLER",
    label: "Recepcionar Vehículo",
    color: "bg-amber-500 hover:bg-amber-400 text-slate-950",
  },
  EN_TALLER: {
    nextStatus: "DIAGNOSTICO",
    label: "Pasar a Diagnóstico",
    color: "bg-purple-500 hover:bg-purple-400 text-white",
  },
  DIAGNOSTICO: {
    nextStatus: "EN_REPARACION",
    label: "Iniciar Reparación",
    color: "bg-blue-500 hover:bg-blue-400 text-white",
  },
  EN_REPARACION: {
    nextStatus: "LISTO",
    label: "¡Coche Listo! (Avisar WhatsApp)",
    color: "bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black",
  },
  LISTO: {
    nextStatus: "ENTREGADO",
    label: "Entregar al Cliente",
    color: "bg-slate-700 hover:bg-slate-600 text-white",
  },
  ENTREGADO: null,
  CANCELADO: null,
};

const PREV_STAGE_CONFIG: Record<AppointmentStatus, AppointmentStatus | null> = {
  AGENDADO: null,
  EN_TALLER: "AGENDADO",
  DIAGNOSTICO: "EN_TALLER",
  EN_REPARACION: "DIAGNOSTICO",
  LISTO: "EN_REPARACION",
  ENTREGADO: "LISTO",
  CANCELADO: null,
};

export function VehicleCard({
  appointment,
  onAdvance,
  onRevert,
  isLoading,
}: VehicleCardProps) {
  const currentStatus = appointment.status as AppointmentStatus;
  const nextStage = NEXT_STAGE_CONFIG[currentStatus];
  const prevStatus = PREV_STAGE_CONFIG[currentStatus];

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-md hover:border-slate-700 transition-all flex flex-col gap-3 group">
      {/* Header: Plate & Tracking */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-800">
          <span className="text-[10px] font-black text-blue-400">🇪🇺 E</span>
          <span className="font-mono font-black text-amber-300 text-xs tracking-wider">
            {appointment.vehicle.plate}
          </span>
        </div>

        <span className="font-mono text-[10px] text-slate-400 font-semibold bg-slate-800/80 px-2 py-0.5 rounded-md">
          {appointment.tracking_id}
        </span>
      </div>

      {/* Vehicle Model & Symptom */}
      <div>
        <h4 className="font-black text-white text-sm leading-tight flex items-center gap-1.5">
          <Car className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span>
            {appointment.vehicle.brand} {appointment.vehicle.model}
          </span>
          <span className="text-slate-400 font-normal text-xs">
            ({appointment.vehicle.year})
          </span>
        </h4>

        <p className="text-xs text-slate-300 mt-1 flex items-center gap-1">
          <Wrench className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span className="font-semibold truncate">{appointment.service.name}</span>
        </p>

        {appointment.symptom_description && (
          <p className="text-[11px] text-slate-400 mt-1 line-clamp-2 bg-slate-950/50 p-2 rounded-lg border border-slate-800/50 italic">
            "{appointment.symptom_description}"
          </p>
        )}
      </div>

      {/* Client details & Price */}
      <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
        <div className="flex items-center gap-1">
          <User className="w-3 h-3 text-slate-500" />
          <span className="truncate max-w-[110px]">{appointment.client.name}</span>
        </div>

        <div className="font-mono font-bold text-amber-400">
          {formatCurrency(appointment.estimated_price_max || appointment.estimated_price_min)}
        </div>
      </div>

      {/* 1-Click Action Button Bar */}
      <div className="pt-1 flex items-center gap-1.5">
        {prevStatus && onRevert && (
          <button
            type="button"
            disabled={isLoading}
            onClick={() => onRevert(appointment)}
            title="Retroceder estado"
            className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors disabled:opacity-50"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
          </button>
        )}

        {nextStage ? (
          <button
            type="button"
            disabled={isLoading}
            onClick={() => onAdvance(appointment)}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-sm active:scale-[0.98] disabled:opacity-50 ${nextStage.color}`}
          >
            {currentStatus === "EN_REPARACION" && (
              <MessageSquare className="w-3.5 h-3.5 fill-current" />
            )}
            <span>{nextStage.label}</span>
            <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
          </button>
        ) : (
          <div className="flex-1 py-1.5 px-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold flex items-center justify-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Vehículo Entregado</span>
          </div>
        )}
      </div>
    </div>
  );
}
