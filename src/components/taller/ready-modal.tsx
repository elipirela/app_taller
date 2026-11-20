"use client";

import React, { useState } from "react";
import { StoredAppointment } from "@/lib/store/appointments-store";
import { formatCurrency } from "@/lib/utils";
import { CheckCircle2, MessageSquare, X, DollarSign, Car, Wrench } from "lucide-react";

interface ReadyModalProps {
  appointment: StoredAppointment;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (finalPrice: number) => void;
  isSubmitting: boolean;
}

export function ReadyModal({
  appointment,
  isOpen,
  onClose,
  onConfirm,
  isSubmitting,
}: ReadyModalProps) {
  const [finalPrice, setFinalPrice] = useState<number>(
    appointment.estimated_price_max || appointment.estimated_price_min || 100
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-700 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl relative text-left">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-slate-400 hover:text-white p-2 rounded-xl bg-slate-800/80 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-5">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6 stroke-[2.5]" />
          </div>
          <div>
            <h3 className="text-lg font-black text-white">Vehículo Terminado</h3>
            <p className="text-xs text-slate-400">Confirmación y aviso por WhatsApp</p>
          </div>
        </div>

        {/* Vehicle & Client Summary */}
        <div className="bg-slate-950/70 rounded-2xl p-4 border border-slate-800 space-y-2 mb-6 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-slate-400 flex items-center gap-1.5">
              <Car className="w-3.5 h-3.5 text-amber-400" />
              Vehículo:
            </span>
            <span className="font-bold text-white">
              {appointment.vehicle.brand} {appointment.vehicle.model} ({appointment.vehicle.plate})
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-slate-400 flex items-center gap-1.5">
              <Wrench className="w-3.5 h-3.5 text-amber-400" />
              Servicio:
            </span>
            <span className="font-bold text-white">{appointment.service.name}</span>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-800/60">
            <span className="text-slate-400">Presupuesto inicial:</span>
            <span className="text-slate-300 font-mono">
              {formatCurrency(appointment.estimated_price_min)} - {formatCurrency(appointment.estimated_price_max)}
            </span>
          </div>
        </div>

        {/* Final Price Input */}
        <div className="mb-6">
          <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
            Importe Final a Facturar (€ IVA inc.)
          </label>
          <div className="relative">
            <input
              type="number"
              step="0.5"
              value={finalPrice}
              onChange={(e) => setFinalPrice(Number(e.target.value))}
              className="w-full bg-slate-800 border border-slate-700 rounded-2xl px-4 py-3 text-lg font-mono font-black text-amber-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <DollarSign className="w-5 h-5 text-slate-500 absolute right-4 top-1/2 -translate-y-1/2" />
          </div>
          <p className="text-[11px] text-slate-400 mt-1.5">
            Este importe exacto se incluirá en el mensaje automático de WhatsApp que recibirá {appointment.client.name}.
          </p>
        </div>

        {/* Buttons */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs transition-colors"
          >
            Cancelar
          </button>

          <button
            type="button"
            disabled={isSubmitting || finalPrice <= 0}
            onClick={() => onConfirm(finalPrice)}
            className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-black text-xs uppercase tracking-wider hover:from-emerald-400 hover:to-teal-400 transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 disabled:opacity-50"
          >
            <MessageSquare className="w-4 h-4 fill-slate-950" />
            <span>{isSubmitting ? "Enviando..." : "Pasar a LISTO y Avisar"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
