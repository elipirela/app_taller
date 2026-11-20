"use client";

import React, { useEffect, useState } from "react";
import confetti from "canvas-confetti";
import {
  CheckCircle2,
  Copy,
  Check,
  Calendar,
  Clock,
  Car,
  Wrench,
  MapPin,
  Share2,
  ShieldCheck,
  ArrowRight,
  MessageSquare,
} from "lucide-react";
import { formatCurrency } from "@/lib/utils";

interface SuccessStepProps {
  trackingId: string;
  summary: {
    vehicle: string;
    service: string;
    priceMin: number;
    priceMax: number;
    date: string;
    time: string;
    clientName: string;
    clientPhone: string;
  };
  onReset: () => void;
}

export function SuccessStep({
  trackingId,
  summary,
  onReset,
}: SuccessStepProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    // Confetti celebration
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ["#f59e0b", "#10b981", "#3b82f6", "#f97316"],
      });
    } catch {
      // Ignore if confetti fails in test env
    }
  }, []);

  const handleCopy = () => {
    navigator.clipboard.writeText(trackingId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const whatsappMessage = encodeURIComponent(
    `¡Hola AutoPro Taller! Acabo de reservar mi cita para mi vehículo (${summary.vehicle}). Mi código de seguimiento es: ${trackingId}. Cita: ${summary.date} a las ${summary.time}.`
  );

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-10 shadow-2xl shadow-black/50 text-center max-w-3xl mx-auto">
      {/* Icon Badge */}
      <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center mx-auto mb-6 shadow-xl shadow-emerald-500/25">
        <CheckCircle2 className="w-10 h-10 text-slate-950 stroke-[2.5]" />
      </div>

      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 mb-3">
        ● Cita Registrada y Confirmada
      </div>

      <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
        ¡Cita Agendada con Éxito!
      </h2>
      <p className="text-sm text-slate-400 mt-2 max-w-lg mx-auto">
        Hemos reservado tu franja de recepción en el taller. Guarda tu código de seguimiento personal para consultar el estado en cualquier momento.
      </p>

      {/* Giant Tracking ID Box */}
      <div className="my-8 p-6 sm:p-8 bg-slate-950 border-2 border-amber-500/50 rounded-3xl relative overflow-hidden group shadow-2xl">
        <div className="absolute top-0 right-0 transform translate-x-4 -translate-y-4 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl" />
        
        <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-2">
          Código Único de Seguimiento (Tracking ID)
        </span>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <span className="text-3xl sm:text-5xl font-mono font-black text-amber-400 tracking-wider">
            {trackingId}
          </span>

          <button
            type="button"
            onClick={handleCopy}
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-xs transition-all flex items-center gap-2 shadow-sm"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-400 stroke-[3]" />
                <span className="text-emerald-400 font-bold">¡Copiado!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-slate-400" />
                <span>Copiar Código</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Summary Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left mb-8">
        <div className="p-4 bg-slate-800/60 rounded-2xl border border-slate-800 flex items-start gap-3">
          <Car className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div className="text-xs">
            <span className="text-slate-400 block font-medium">Vehículo y Matrícula</span>
            <span className="font-bold text-white text-sm">{summary.vehicle}</span>
          </div>
        </div>

        <div className="p-4 bg-slate-800/60 rounded-2xl border border-slate-800 flex items-start gap-3">
          <Wrench className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div className="text-xs">
            <span className="text-slate-400 block font-medium">Reparación Estimada</span>
            <span className="font-bold text-white text-sm">{summary.service}</span>
            <span className="text-amber-400 font-bold block mt-0.5">
              {formatCurrency(summary.priceMin)} — {formatCurrency(summary.priceMax)}
            </span>
          </div>
        </div>

        <div className="p-4 bg-slate-800/60 rounded-2xl border border-slate-800 flex items-start gap-3">
          <Calendar className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" />
          <div className="text-xs">
            <span className="text-slate-400 block font-medium">Fecha y Hora de Cita</span>
            <span className="font-bold text-white text-sm">
              {summary.date} a las {summary.time} h
            </span>
          </div>
        </div>

        <div className="p-4 bg-slate-800/60 rounded-2xl border border-slate-800 flex items-start gap-3">
          <MapPin className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
          <div className="text-xs">
            <span className="text-slate-400 block font-medium">Ubicación del Taller</span>
            <span className="font-bold text-white text-sm">
              Polígono Las Palmeras, Nave 14
            </span>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
        <a
          href={`https://wa.me/?text=${whatsappMessage}`}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20"
        >
          <MessageSquare className="w-4 h-4" />
          <span>Guardar en WhatsApp</span>
        </a>

        <button
          type="button"
          onClick={onReset}
          className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs tracking-wider transition-all flex items-center justify-center gap-2"
        >
          <span>Nueva Estimación de Presupuesto</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
