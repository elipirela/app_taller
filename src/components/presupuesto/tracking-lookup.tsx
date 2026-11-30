"use client";

import React, { useState } from "react";
import { Search, Loader2, AlertCircle } from "lucide-react";

export function TrackingLookup() {
  const [trackingInput, setTrackingInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [appointment, setAppointment] = useState<{ tracking_id: string; status: string } | null>(null);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackingInput.trim()) return;

    setLoading(true);
    setError("");
    setAppointment(null);

    try {
      const res = await fetch(`/api/tracking/${encodeURIComponent(trackingInput.trim())}`);
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "No se encontró cita con ese código.");
      }

      setAppointment(data.appointment);
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : "Error al buscar el código de seguimiento.");
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "AGENDADO":
        return { label: "Cita Agendada", color: "bg-sky-500/20 text-sky-400 border-sky-500/30" };
      case "EN_TALLER":
        return { label: "Vehículo en Taller", color: "bg-amber-500/20 text-amber-400 border-amber-500/30" };
      case "DIAGNOSTICO":
        return { label: "En Diagnóstico", color: "bg-purple-500/20 text-purple-400 border-purple-500/30" };
      case "EN_REPARACION":
        return { label: "En Reparación Activa", color: "bg-blue-500/20 text-blue-400 border-blue-500/30" };
      case "LISTO":
        return { label: "¡Coche Listo para Recoger!", color: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30 font-bold animate-pulse" };
      case "ENTREGADO":
        return { label: "Entregado al Cliente", color: "bg-slate-500/20 text-slate-400 border-slate-500/30" };
      case "CANCELADO":
        return { label: "Cancelado", color: "bg-rose-500/20 text-rose-400 border-rose-500/30" };
      default:
        return { label: status, color: "bg-slate-500/20 text-slate-400 border-slate-500/30" };
    }
  };

  return (
    <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 sm:p-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
        <div>
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Search className="w-4 h-4 text-amber-400" />
            ¿Ya tienes cita? Consulta tu Tracking ID
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Introduce el código (ej. TL-26-ABCDEFGH2345) para conocer el estado en vivo de tu vehículo.
          </p>
        </div>

        <form onSubmit={handleLookup} className="flex items-center gap-2 w-full sm:w-auto">
          <input
            type="text"
            placeholder="TL-26-ABCDEFGH2345"
            value={trackingInput}
            onChange={(e) => setTrackingInput(e.target.value.toUpperCase())}
            className="w-full sm:w-44 bg-slate-800/90 border border-slate-700 rounded-xl px-3 py-2 text-xs font-mono font-bold uppercase tracking-wider text-amber-300 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
          <button
            type="submit"
            disabled={loading || !trackingInput.trim()}
            className="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs uppercase tracking-wider hover:bg-amber-400 transition-all flex items-center gap-1.5 shrink-0 disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
            <span>Consultar</span>
          </button>
        </form>
      </div>

      {error && (
        <div className="mt-3 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {appointment && (
        <div className="mt-4 p-5 bg-slate-950/80 border border-slate-800 rounded-2xl animate-in fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-xs text-slate-400 font-mono">
                Tracking: <strong className="text-amber-400 font-bold">{appointment.tracking_id}</strong>
              </span>
            </div>

            <div>
              {(() => {
                const badge = getStatusBadge(appointment.status);
                return (
                  <span className={`inline-block px-3 py-1.5 rounded-full text-xs font-semibold border ${badge.color}`}>
                    ● {badge.label}
                  </span>
                );
              })()}
            </div>
          </div>

        </div>
      )}
    </div>
  );
}
