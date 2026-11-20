"use client";

import React, { useState, useEffect } from "react";
import { StoredAppointment } from "@/lib/store/appointments-store";
import { KanbanColumn } from "./kanban-column";
import { ReadyModal } from "./ready-modal";
import { NotificationToast } from "./notification-toast";
import { StatsBar } from "./stats-bar";
import type { AppointmentStatus } from "@/lib/types";
import { WhatsAppNotificationResult } from "@/lib/services/whatsapp-service";
import {
  Calendar,
  Car,
  Search,
  Wrench,
  CheckCircle2,
  RefreshCw,
  Sparkles,
  ClipboardList,
  Flag,
} from "lucide-react";

const COLUMNS_CONFIG: {
  status: AppointmentStatus;
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  badgeColor: string;
}[] = [
  {
    status: "AGENDADO",
    title: "1. Agendados",
    icon: Calendar,
    color: "bg-sky-500/10 text-sky-400 border border-sky-500/20",
    badgeColor: "bg-sky-500/20 text-sky-400",
  },
  {
    status: "EN_TALLER",
    title: "2. En Recepción",
    icon: Car,
    color: "bg-amber-500/10 text-amber-400 border border-amber-500/20",
    badgeColor: "bg-amber-500/20 text-amber-400",
  },
  {
    status: "DIAGNOSTICO",
    title: "3. Diagnóstico",
    icon: ClipboardList,
    color: "bg-purple-500/10 text-purple-400 border border-purple-500/20",
    badgeColor: "bg-purple-500/20 text-purple-400",
  },
  {
    status: "EN_REPARACION",
    title: "4. En Reparación",
    icon: Wrench,
    color: "bg-blue-500/10 text-blue-400 border border-blue-500/20",
    badgeColor: "bg-blue-500/20 text-blue-400",
  },
  {
    status: "LISTO",
    title: "5. Coche Listo",
    icon: Sparkles,
    color: "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20",
    badgeColor: "bg-emerald-500/20 text-emerald-400 animate-pulse",
  },
  {
    status: "ENTREGADO",
    title: "6. Entregados",
    icon: Flag,
    color: "bg-slate-700/10 text-slate-400 border border-slate-700/20",
    badgeColor: "bg-slate-800 text-slate-400",
  },
];

const NEXT_STATUS_MAP: Record<AppointmentStatus, AppointmentStatus | null> = {
  AGENDADO: "EN_TALLER",
  EN_TALLER: "DIAGNOSTICO",
  DIAGNOSTICO: "EN_REPARACION",
  EN_REPARACION: "LISTO",
  LISTO: "ENTREGADO",
  ENTREGADO: null,
  CANCELADO: null,
};

const PREV_STATUS_MAP: Record<AppointmentStatus, AppointmentStatus | null> = {
  AGENDADO: null,
  EN_TALLER: "AGENDADO",
  DIAGNOSTICO: "EN_TALLER",
  EN_REPARACION: "DIAGNOSTICO",
  LISTO: "EN_REPARACION",
  ENTREGADO: "LISTO",
  CANCELADO: null,
};

export function KanbanBoard() {
  const [appointments, setAppointments] = useState<StoredAppointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [searchFilter, setSearchFilter] = useState("");

  // Modal para confirmar estado LISTO
  const [readyModalItem, setReadyModalItem] = useState<StoredAppointment | null>(
    null
  );
  const [isSubmittingReady, setIsSubmittingReady] = useState(false);

  // Toast de notificación WhatsApp
  const [lastNotification, setLastNotification] =
    useState<WhatsAppNotificationResult | null>(null);

  const fetchAppointments = async () => {
    try {
      const res = await fetch("/api/mechanic/appointments");
      const data = await res.json();
      if (data.appointments) {
        setAppointments(data.appointments);
      }
    } catch (err) {
      console.error("Error cargando citas del taller:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
    const interval = setInterval(fetchAppointments, 20000); // Poll cada 20s
    return () => clearInterval(interval);
  }, []);

  // Transición de estado en 1 clic
  const handleTransition = async (
    appointment: StoredAppointment,
    targetStatus: AppointmentStatus,
    finalPrice?: number
  ) => {
    setUpdatingId(appointment.id || appointment.tracking_id);
    try {
      const res = await fetch(
        `/api/mechanic/appointments/${appointment.id || appointment.tracking_id}/status`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            status: targetStatus,
            finalPrice,
          }),
        }
      );

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Error al actualizar estado");
      }

      // Actualizar estado local inmediatamente
      setAppointments((prev) =>
        prev.map((item) =>
          item.tracking_id === appointment.tracking_id
            ? {
                ...item,
                status: targetStatus,
                estimated_price_max: finalPrice || item.estimated_price_max,
              }
            : item
        )
      );

      // Si se disparó WhatsApp, mostrar toast
      if (data.whatsappNotification) {
        setLastNotification(data.whatsappNotification);
      }
    } catch (err) {
      console.error("Error en transición de estado:", err);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleAdvance = (appointment: StoredAppointment) => {
    const next = NEXT_STATUS_MAP[appointment.status as AppointmentStatus];
    if (!next) return;

    // Si el siguiente estado es LISTO, abrir modal para confirmar precio final
    if (next === "LISTO") {
      setReadyModalItem(appointment);
      return;
    }

    handleTransition(appointment, next);
  };

  const handleRevert = (appointment: StoredAppointment) => {
    const prev = PREV_STATUS_MAP[appointment.status as AppointmentStatus];
    if (!prev) return;
    handleTransition(appointment, prev);
  };

  const handleConfirmReady = async (finalPrice: number) => {
    if (!readyModalItem) return;
    setIsSubmittingReady(true);
    await handleTransition(readyModalItem, "LISTO", finalPrice);
    setIsSubmittingReady(false);
    setReadyModalItem(null);
  };

  const filteredAppointments = appointments.filter((appt) => {
    if (!searchFilter.trim()) return true;
    const q = searchFilter.toLowerCase();
    return (
      appt.vehicle.plate.toLowerCase().includes(q) ||
      appt.vehicle.brand.toLowerCase().includes(q) ||
      appt.vehicle.model.toLowerCase().includes(q) ||
      appt.client.name.toLowerCase().includes(q) ||
      appt.tracking_id.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* Workshop Stats Banner */}
      <StatsBar appointments={appointments} />

      {/* Control Bar: Search & Refresh */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-900 border border-slate-800 rounded-2xl p-4">
        <div className="relative w-full sm:w-80">
          <input
            type="text"
            placeholder="Filtrar por matrícula, modelo o cliente..."
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
          <button
            type="button"
            onClick={fetchAppointments}
            disabled={loading}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs transition-colors flex items-center gap-2 border border-slate-700 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Actualizar</span>
          </button>
        </div>
      </div>

      {/* Kanban Columns Horizontal Scroller */}
      <div className="flex gap-4 overflow-x-auto pb-6 scrollbar-thin scrollbar-thumb-slate-800">
        {COLUMNS_CONFIG.map((col) => {
          const colAppointments = filteredAppointments.filter(
            (a) => a.status === col.status
          );
          return (
            <KanbanColumn
              key={col.status}
              status={col.status}
              title={col.title}
              icon={col.icon}
              color={col.color}
              badgeColor={col.badgeColor}
              appointments={colAppointments}
              onAdvance={handleAdvance}
              onRevert={handleRevert}
              isLoading={!!updatingId}
            />
          );
        })}
      </div>

      {/* Modal Confirmar Coche Listo */}
      {readyModalItem && (
        <ReadyModal
          appointment={readyModalItem}
          isOpen={true}
          onClose={() => setReadyModalItem(null)}
          onConfirm={handleConfirmReady}
          isSubmitting={isSubmittingReady}
        />
      )}

      {/* Notification Toast de WhatsApp */}
      {lastNotification && (
        <NotificationToast
          notification={lastNotification}
          onClose={() => setLastNotification(null)}
        />
      )}
    </div>
  );
}
