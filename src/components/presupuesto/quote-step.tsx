"use client";

import React from "react";
import {
  Receipt,
  Car,
  Wrench,
  Clock,
  ShieldCheck,
  Check,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  AlertCircle,
} from "lucide-react";
import type { SelectedServiceData, VehicleData } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";

interface QuoteStepProps {
  vehicle: VehicleData;
  service: SelectedServiceData;
  symptomDesc?: string;
  onNext: () => void;
  onBack: () => void;
}

export function QuoteStep({
  vehicle,
  service,
  symptomDesc,
  onNext,
  onBack,
}: QuoteStepProps) {
  const averageEstimate = Math.round((service.priceMin + service.priceMax) / 2);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-10 shadow-xl shadow-black/40">
      <div className="mb-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 mb-3">
          <Receipt className="w-3.5 h-3.5" />
          Paso 3: Estimación y Presupuesto Transparente
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Tu presupuesto estimado está listo
        </h2>
        <p className="text-sm text-slate-400 mt-2">
          Sin costes ocultos. El precio final nunca superará el máximo indicado sin tu autorización previa.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Budget Card */}
        <div className="lg:col-span-2 space-y-6">
          {/* Price Range Highlight Box */}
          <div className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-amber-950/20 border-2 border-amber-500/40 rounded-3xl p-6 sm:p-8 shadow-2xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-amber-400 block mb-1">
                  Rango Estimado Oficial
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl sm:text-4xl font-black text-white tracking-tight">
                    {formatCurrency(service.priceMin)}
                  </span>
                  <span className="text-xl sm:text-2xl font-bold text-slate-500">—</span>
                  <span className="text-3xl sm:text-4xl font-black text-amber-400 tracking-tight">
                    {formatCurrency(service.priceMax)}
                  </span>
                </div>
              </div>

              <div className="bg-slate-800/80 px-4 py-2.5 rounded-2xl border border-slate-700/80 text-left sm:text-right">
                <span className="text-[11px] text-slate-400 block">Promedio habitual</span>
                <span className="text-base font-extrabold text-emerald-400">
                  ~ {formatCurrency(averageEstimate)}
                </span>
              </div>
            </div>

            {/* Service & Vehicle pills */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-slate-800 text-xs">
              <div className="flex items-center gap-3 bg-slate-900/90 p-3 rounded-xl border border-slate-800">
                <Car className="w-4 h-4 text-amber-400 shrink-0" />
                <div>
                  <span className="text-slate-400 block text-[10px]">Vehículo</span>
                  <span className="font-bold text-white">
                    {vehicle.brand} {vehicle.model} ({vehicle.year})
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3 bg-slate-900/90 p-3 rounded-xl border border-slate-800">
                <Wrench className="w-4 h-4 text-amber-400 shrink-0" />
                <div>
                  <span className="text-slate-400 block text-[10px]">Intervención</span>
                  <span className="font-bold text-white">{service.serviceName}</span>
                </div>
              </div>
            </div>

            {/* AI explanation if present */}
            {service.isAiSuggested && service.aiExplanation && (
              <div className="mt-4 bg-indigo-950/40 border border-indigo-500/30 rounded-2xl p-4 text-xs text-indigo-200 flex items-start gap-3">
                <Sparkles className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-white block mb-0.5">
                    Interpretado por Asistente IA del Taller:
                  </span>
                  <p className="leading-relaxed">{service.aiExplanation}</p>
                </div>
              </div>
            )}
          </div>

          {/* Breakdown checklist */}
          <div className="bg-slate-800/40 border border-slate-800 rounded-2xl p-6">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-4">
              ¿Qué incluye este presupuesto?
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-300">
              <div className="flex items-center gap-2.5">
                <div className="w-5 h-5 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </div>
                <span>Mano de obra certificada</span>
              </div>
              <div className="flex items-center gap-2.5">
                <div className="w-5 h-5 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </div>
                <span>Recambios de calidad original (OEM)</span>
              </div>
              <div className="flex items-center gap-2.5">
                <div className="w-5 h-5 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </div>
                <span>Gestión ecológica y reciclaje de residuos</span>
              </div>
              <div className="flex items-center gap-2.5">
                <div className="w-5 h-5 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </div>
                <span>Revisión de seguridad de 25 puntos clave</span>
              </div>
            </div>
          </div>
        </div>

        {/* Guarantees & Workshop Policies Sidebar */}
        <div className="space-y-4">
          <div className="bg-slate-800/60 border border-slate-700/80 rounded-3xl p-6 space-y-4">
            <h4 className="font-bold text-white text-sm flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-amber-400" />
              Compromiso de Confianza
            </h4>

            <div className="space-y-3 text-xs text-slate-300">
              <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800">
                <strong className="text-white block mb-0.5">12 Meses de Garantía</strong>
                En todas las piezas y mano de obra realizadas en taller.
              </div>

              <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800">
                <strong className="text-white block mb-0.5">Cero Extras Ocultos</strong>
                Si el mecánico detecta otra avería, te enviará fotos y podrás autorizarla o rechazarla por WhatsApp.
              </div>

              <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800">
                <strong className="text-white block mb-0.5">Tiempo Estimado</strong>
                Aproximadamente {service.estimatedMinutes} minutos de intervención activa.
              </div>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-200 flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <p>
              En el siguiente paso podrás elegir la fecha y franja horaria que mejor te convenga para recepcionar tu vehículo.
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="mt-8 pt-6 border-t border-slate-800 flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="px-6 py-3.5 rounded-2xl bg-slate-800 text-slate-300 font-semibold text-xs tracking-wider hover:bg-slate-700 transition-all flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Modificar Avería</span>
        </button>

        <button
          type="button"
          onClick={onNext}
          className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-bold text-xs uppercase tracking-wider shadow-lg shadow-orange-500/25 hover:from-amber-400 hover:to-orange-400 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2"
        >
          <span>Elegir Día y Hora para Cita</span>
          <ArrowRight className="w-4 h-4 stroke-[2.5]" />
        </button>
      </div>
    </div>
  );
}
