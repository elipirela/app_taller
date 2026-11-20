"use client";

import React from "react";
import { Wrench, MapPin, Phone, Mail, ShieldCheck } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-400 border-t border-slate-900 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-amber-500 flex items-center justify-center">
                <Wrench className="w-4 h-4 text-slate-950" />
              </div>
              <span className="font-bold text-white text-lg">AUTOPRO TALLER</span>
            </div>
            <p className="text-xs leading-relaxed text-slate-400">
              Presupuestos instantáneos con inteligencia artificial, transparencia sin sorpresas y seguimiento digital de tu vehículo en tiempo real.
            </p>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-white font-semibold text-sm mb-3">Contacto Directo</h4>
            <ul className="space-y-2 text-xs">
              <li className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-amber-400" />
                <span>Polígono Industrial Las Palmeras, Nave 14</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-emerald-400" />
                <span>+34 910 000 000 / WhatsApp disponible</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-sky-400" />
                <span>citas@autoprotaller.com</span>
              </li>
            </ul>
          </div>

          {/* Guarantees */}
          <div>
            <h4 className="text-white font-semibold text-sm mb-3">Garantía del Taller</h4>
            <ul className="space-y-2 text-xs">
              <li className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>12 meses de garantía en piezas y mano de obra</span>
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Sin costes ocultos: apruebas todo antes</span>
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Piezas originales o de primera calidad OEM</span>
              </li>
            </ul>
          </div>

          {/* Outcomes */}
          <div>
            <h4 className="text-white font-semibold text-sm mb-3">Metodología ODD</h4>
            <p className="text-xs text-slate-400 mb-2">
              Fase 1: Presupuesto instantáneo y cita digital en menos de 2 minutos.
            </p>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              ● Outcome 1 Activo
            </span>
          </div>
        </div>

        <div className="border-t border-slate-900 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© 2026 AutoPro Taller. Todos los derechos reservados.</p>
          <p>Desarrollado bajo estándares Outcome-Driven Development (ODD).</p>
        </div>
      </div>
    </footer>
  );
}
