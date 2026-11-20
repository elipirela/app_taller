"use client";

import React, { useState, useEffect } from "react";
import {
  CalendarCheck,
  Clock,
  User,
  Phone,
  Mail,
  ArrowRight,
  ArrowLeft,
  Calendar,
  AlertCircle,
  Loader2,
  Lock,
} from "lucide-react";
import type {
  AppointmentBookingData,
  SelectedServiceData,
  VehicleData,
} from "@/lib/types";
import { ContactSchema } from "@/lib/types";

interface AppointmentStepProps {
  vehicle: VehicleData;
  service: SelectedServiceData;
  symptomDesc?: string;
  onBookSuccess: (response: {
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
  }) => void;
  onBack: () => void;
}

interface SlotItem {
  time: string;
  available: boolean;
}

export function AppointmentStep({
  vehicle,
  service,
  symptomDesc,
  onBookSuccess,
  onBack,
}: AppointmentStepProps) {
  const [dateOptions, setDateOptions] = useState<{ dateStr: string; label: string; dayName: string }[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [selectedTime, setSelectedTime] = useState<string>("");
  const [slots, setSlots] = useState<SlotItem[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);

  useEffect(() => {
    const list: { dateStr: string; label: string; dayName: string }[] = [];
    const today = new Date();
    const current = new Date(today);
    current.setDate(current.getDate() + 1);

    while (list.length < 8) {
      const day = current.getDay();
      if (day !== 0) {
        const yyyy = current.getFullYear();
        const mm = String(current.getMonth() + 1).padStart(2, "0");
        const dd = String(current.getDate()).padStart(2, "0");
        const dateStr = `${yyyy}-${mm}-${dd}`;
        const dayName = current.toLocaleDateString("es-ES", { weekday: "short" });
        const label = current.toLocaleDateString("es-ES", {
          day: "numeric",
          month: "short",
        });
        list.push({ dateStr, label, dayName });
      }
      current.setDate(current.getDate() + 1);
    }
    setDateOptions(list);
    if (list.length > 0) {
      setSelectedDate(list[0].dateStr);
    }
  }, []);

  // Client info
  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  // Fetch slots whenever selectedDate changes
  useEffect(() => {
    if (!selectedDate) return;
    async function fetchSlots() {
      setLoadingSlots(true);
      setSelectedTime("");
      try {
        const res = await fetch(`/api/slots?date=${selectedDate}`);
        const data = await res.json();
        if (data.slots) {
          setSlots(data.slots);
        }
      } catch (err) {
        console.error("Error fetching slots:", err);
      } finally {
        setLoadingSlots(false);
      }
    }
    fetchSlots();
  }, [selectedDate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError("");

    const validation = ContactSchema.safeParse({
      name: clientName,
      phone: clientPhone,
      email: clientEmail,
      date: selectedDate,
      time: selectedTime,
    });

    if (!validation.success) {
      const fieldErrors: Record<string, string> = {};
      validation.error.issues.forEach((err: any) => {
        if (err.path && err.path[0]) {
          fieldErrors[String(err.path[0])] = err.message;
        }
      });
      setErrors(fieldErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      const bookingData: AppointmentBookingData = {
        date: selectedDate,
        time: selectedTime,
        clientName,
        clientPhone,
        clientEmail: clientEmail || undefined,
        symptomDescription: symptomDesc || undefined,
      };

      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vehicle,
          service,
          booking: bookingData,
        }),
      });

      const result = await res.json();
      if (!res.ok) {
        throw new Error(result.error || "Error al procesar la cita");
      }

      onBookSuccess({
        trackingId: result.trackingId,
        summary: result.summary,
      });
    } catch (err: unknown) {
      const error = err as Error;
      setSubmitError(error.message || "Error al conectar con el servidor.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-10 shadow-xl shadow-black/40">
      <div className="mb-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-sky-500/10 text-sky-400 border border-sky-500/20 mb-3">
          <CalendarCheck className="w-3.5 h-3.5" />
          Paso 4: Reserva de Cita y Contacto
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Elige fecha y hora de recepción
        </h2>
        <p className="text-sm text-slate-400 mt-2">
          Te bloqueamos la franja de entrada para evitar esperas y asignarte un box de trabajo directo.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Step 4.1: Date selector chips */}
        <div>
          <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-3">
            Selecciona el día de entrada
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-2.5">
            {dateOptions.map((opt) => {
              const isSelected = selectedDate === opt.dateStr;
              return (
                <button
                  type="button"
                  key={opt.dateStr}
                  onClick={() => setSelectedDate(opt.dateStr)}
                  className={`p-3 rounded-2xl border text-center transition-all flex flex-col items-center justify-center ${
                    isSelected
                      ? "bg-amber-500 text-slate-950 border-amber-400 font-bold shadow-lg shadow-amber-500/20 scale-105"
                      : "bg-slate-800/70 text-slate-300 border-slate-700/80 hover:bg-slate-800 hover:border-slate-600"
                  }`}
                >
                  <span className="text-[10px] uppercase font-bold tracking-wider opacity-75">
                    {opt.dayName}
                  </span>
                  <span className="text-sm font-black mt-0.5">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 4.2: Time slots */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <label className="text-xs font-bold text-slate-300 uppercase tracking-wider">
              Franja horaria disponible
            </label>
            <span className="text-xs text-slate-400 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              Recepción cada 60 min
            </span>
          </div>

          {loadingSlots ? (
            <div className="py-8 flex items-center justify-center text-xs text-slate-400 gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-amber-400" />
              Consultando disponibilidad en tiempo real...
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-9 gap-2">
              {slots.map((slot) => {
                const isSelected = selectedTime === slot.time;
                return (
                  <button
                    type="button"
                    key={slot.time}
                    disabled={!slot.available}
                    onClick={() => {
                      setSelectedTime(slot.time);
                      if (errors.time) setErrors((prev) => ({ ...prev, time: "" }));
                    }}
                    className={`py-3 px-2 rounded-xl text-xs font-bold border transition-all flex flex-col items-center justify-center ${
                      !slot.available
                        ? "bg-slate-950/60 text-slate-600 border-slate-800/80 cursor-not-allowed line-through"
                        : isSelected
                        ? "bg-amber-500 text-slate-950 border-amber-400 shadow-md shadow-amber-500/20 scale-105"
                        : "bg-slate-800/80 text-slate-200 border-slate-700 hover:border-amber-500/50 hover:bg-slate-800"
                    }`}
                  >
                    <span>{slot.time}</span>
                    {!slot.available && (
                      <span className="text-[9px] no-underline font-normal text-rose-500">
                        Ocupado
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
          {errors.time && (
            <p className="text-xs text-rose-400 mt-2 flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5" />
              {errors.time}
            </p>
          )}
        </div>

        {/* Step 4.3: Contact Form */}
        <div className="border-t border-slate-800 pt-6">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-4">
            Datos de contacto del titular
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Nombre */}
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                Nombre y Apellidos <span className="text-amber-400">*</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Carlos García López"
                  value={clientName}
                  onChange={(e) => {
                    setClientName(e.target.value);
                    if (errors.name) setErrors((prev) => ({ ...prev, name: "" }));
                  }}
                  className={`w-full bg-slate-800/80 border rounded-2xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500 ${
                    errors.name ? "border-rose-500" : "border-slate-700"
                  }`}
                />
                <User className="w-4 h-4 text-slate-500 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
              {errors.name && (
                <p className="text-xs text-rose-400 mt-1">{errors.name}</p>
              )}
            </div>

            {/* Teléfono */}
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                Teléfono móvil (WhatsApp) <span className="text-amber-400">*</span>
              </label>
              <div className="relative">
                <input
                  type="tel"
                  placeholder="612 345 678"
                  value={clientPhone}
                  onChange={(e) => {
                    setClientPhone(e.target.value);
                    if (errors.phone) setErrors((prev) => ({ ...prev, phone: "" }));
                  }}
                  className={`w-full bg-slate-800/80 border rounded-2xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500 ${
                    errors.phone ? "border-rose-500" : "border-slate-700"
                  }`}
                />
                <Phone className="w-4 h-4 text-slate-500 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
              {errors.phone && (
                <p className="text-xs text-rose-400 mt-1">{errors.phone}</p>
              )}
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                Email (opcional para factura)
              </label>
              <div className="relative">
                <input
                  type="email"
                  placeholder="carlos@email.com"
                  value={clientEmail}
                  onChange={(e) => {
                    setClientEmail(e.target.value);
                    if (errors.email) setErrors((prev) => ({ ...prev, email: "" }));
                  }}
                  className={`w-full bg-slate-800/80 border rounded-2xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500 ${
                    errors.email ? "border-rose-500" : "border-slate-700"
                  }`}
                />
                <Mail className="w-4 h-4 text-slate-500 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
              {errors.email && (
                <p className="text-xs text-rose-400 mt-1">{errors.email}</p>
              )}
            </div>
          </div>
        </div>

        {submitError && (
          <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{submitError}</span>
          </div>
        )}

        {/* Navigation & Submit */}
        <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            className="px-6 py-3.5 rounded-2xl bg-slate-800 text-slate-300 font-semibold text-xs tracking-wider hover:bg-slate-700 transition-all flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver al Presupuesto</span>
          </button>

          <button
            type="submit"
            disabled={isSubmitting}
            className="px-8 py-4 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-500 text-slate-950 font-black text-sm uppercase tracking-wider shadow-xl shadow-orange-500/30 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-3 disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-slate-950" />
                <span>Bloqueando Cita y Guardando...</span>
              </>
            ) : (
              <>
                <Lock className="w-4 h-4 stroke-[2.5]" />
                <span>Confirmar Cita y Obtener Tracking ID</span>
                <ArrowRight className="w-4 h-4 stroke-[2.5]" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
