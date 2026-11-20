"use client";

import React from "react";
import { Car, Wrench, Receipt, CalendarCheck, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface WizardStepperProps {
  currentStep: number;
  onStepClick?: (step: number) => void;
}

const STEPS = [
  { step: 1, label: "Vehículo", icon: Car },
  { step: 2, label: "Avería / Síntoma", icon: Wrench },
  { step: 3, label: "Presupuesto", icon: Receipt },
  { step: 4, label: "Cita y Contacto", icon: CalendarCheck },
  { step: 5, label: "Confirmación", icon: CheckCircle2 },
];

export function WizardStepper({ currentStep }: WizardStepperProps) {
  return (
    <div className="w-full py-4">
      {/* Mobile Indicator */}
      <div className="md:hidden flex items-center justify-between px-2 mb-2">
        <span className="text-xs font-semibold text-amber-400 uppercase tracking-wider">
          Paso {currentStep} de 5
        </span>
        <span className="text-xs font-medium text-slate-300">
          {STEPS[currentStep - 1]?.label}
        </span>
      </div>

      {/* Progress Bar Mobile */}
      <div className="md:hidden w-full bg-slate-800 h-2 rounded-full overflow-hidden">
        <div
          className="bg-gradient-to-r from-amber-500 to-orange-500 h-full transition-all duration-300"
          style={{ width: `${(currentStep / 5) * 100}%` }}
        />
      </div>

      {/* Desktop Stepper */}
      <div className="hidden md:flex items-center justify-between relative max-w-3xl mx-auto">
        {/* Background track line */}
        <div className="absolute top-1/2 left-6 right-6 -translate-y-1/2 h-1 bg-slate-800 -z-0" />
        
        {/* Active track line */}
        <div
          className="absolute top-1/2 left-6 -translate-y-1/2 h-1 bg-gradient-to-r from-amber-500 to-orange-500 -z-0 transition-all duration-500"
          style={{
            width: `${((Math.min(currentStep, 5) - 1) / 4) * 92}%`,
          }}
        />

        {STEPS.map((s) => {
          const Icon = s.icon;
          const isCompleted = currentStep > s.step;
          const isCurrent = currentStep === s.step;

          return (
            <div key={s.step} className="flex flex-col items-center relative z-10">
              <div
                className={cn(
                  "w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-sm transition-all duration-300 border-2 shadow-md",
                  isCompleted
                    ? "bg-amber-500 border-amber-400 text-slate-950 shadow-amber-500/30 scale-95"
                    : isCurrent
                    ? "bg-slate-900 border-amber-400 text-amber-400 shadow-amber-500/20 ring-4 ring-amber-500/20 scale-105"
                    : "bg-slate-900 border-slate-700 text-slate-500"
                )}
              >
                {isCompleted ? (
                  <CheckCircle2 className="w-6 h-6 stroke-[2.5]" />
                ) : (
                  <Icon className="w-5 h-5" />
                )}
              </div>
              <span
                className={cn(
                  "mt-2 text-xs font-semibold tracking-wide transition-colors whitespace-nowrap",
                  isCurrent
                    ? "text-amber-400"
                    : isCompleted
                    ? "text-slate-200"
                    : "text-slate-500"
                )}
              >
                {s.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
