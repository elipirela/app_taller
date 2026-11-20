import React, { Suspense } from "react";
import { WizardContainer } from "@/components/presupuesto/wizard-container";
import { TrackingLookup } from "@/components/presupuesto/tracking-lookup";
import { Header } from "@/components/shared/header";
import { Footer } from "@/components/shared/footer";
import {
  ShieldCheck,
  Zap,
  Sparkles,
  Clock,
  CheckCircle,
  Star,
  Users,
  Car,
} from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-amber-500 selection:text-slate-950">
      <Header />

      {/* Hero Header Section */}
      <section className="relative overflow-hidden pt-12 pb-8 border-b border-slate-900 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-950/20 via-slate-950 to-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Tagline */}
          <div className="text-center max-w-3xl mx-auto space-y-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20 shadow-inner">
              <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
              <span>OUTCOME 1 • Presupuesto Instantáneo & Reserva Digital</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.1]">
              Tu Taller de Confianza,{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-orange-400 to-amber-500">
                Sin Sorpresas en la Factura
              </span>
            </h1>

            <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed">
              Calcula el presupuesto estimado de tu reparación en menos de 2 minutos, analiza síntomas con inteligencia artificial y reserva tu cita con código de seguimiento en tiempo real.
            </p>

            {/* Quick trust metrics */}
            <div className="flex flex-wrap items-center justify-center gap-6 pt-2 text-xs text-slate-400">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span className="font-semibold text-slate-200">Garantía 12 Meses</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-amber-400" />
                <span className="font-semibold text-slate-200">Cita en 2 Minutos</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                <span className="font-semibold text-slate-200">4.9 / 5 Valoración</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Interactive Wizard Section */}
      <main className="flex-1 py-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <Suspense fallback={<div className="py-20 text-center text-slate-500 text-sm">Cargando asistente de presupuestos...</div>}>
            <WizardContainer />
          </Suspense>
          
          {/* Tracking ID Quick Lookup for returning clients */}
          <Suspense fallback={null}>
            <TrackingLookup />
          </Suspense>
        </div>
      </main>

      <Footer />
    </div>
  );
}
