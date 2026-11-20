"use client";

import React, { useState } from "react";
import { Car, ArrowRight, Sparkles, Check, Hash, Calendar, Tag } from "lucide-react";
import type { VehicleData } from "@/lib/types";
import { VehicleSchema } from "@/lib/types";

interface VehicleStepProps {
  initialData: VehicleData;
  onNext: (data: VehicleData) => void;
}

const COMMON_BRANDS = [
  "SEAT",
  "Volkswagen",
  "Renault",
  "Peugeot",
  "Toyota",
  "Ford",
  "BMW",
  "Audi",
  "Mercedes-Benz",
  "Hyundai",
  "Kia",
  "Nissan",
  "Citroën",
  "Opel",
];

export function VehicleStep({ initialData, onNext }: VehicleStepProps) {
  const [brand, setBrand] = useState(initialData.brand || "");
  const [model, setModel] = useState(initialData.model || "");
  const [year, setYear] = useState<number | string>(initialData.year || 2018);
  const [plate, setPlate] = useState(initialData.plate || "");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleBrandSelect = (b: string) => {
    setBrand(b);
    if (errors.brand) {
      setErrors((prev) => ({ ...prev, brand: "" }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = VehicleSchema.safeParse({
      brand,
      model,
      year: Number(year),
      plate,
    });

    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.issues.forEach((err: any) => {
        if (err.path && err.path[0]) {
          fieldErrors[String(err.path[0])] = err.message;
        }
      });
      setErrors(fieldErrors);
      return;
    }

    onNext({
      brand: result.data.brand,
      model: result.data.model,
      year: result.data.year,
      plate: result.data.plate.toUpperCase().trim(),
    });
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-10 shadow-xl shadow-black/40">
      <div className="mb-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20 mb-3">
          <Car className="w-3.5 h-3.5" />
          Paso 1: Identificación del Vehículo
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          ¿Qué coche vamos a revisar hoy?
        </h2>
        <p className="text-sm text-slate-400 mt-2">
          Introduce los datos de tu coche para ajustar con exactitud las piezas, tiempos de taller y el presupuesto estimado.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Quick Brands Grid */}
        <div>
          <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2.5">
            Marcas frecuentes
          </label>
          <div className="flex flex-wrap gap-2">
            {COMMON_BRANDS.map((b) => (
              <button
                type="button"
                key={b}
                onClick={() => handleBrandSelect(b)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all ${
                  brand.toLowerCase() === b.toLowerCase()
                    ? "bg-amber-500 text-slate-950 border-amber-400 font-bold shadow-md shadow-amber-500/20 scale-105"
                    : "bg-slate-800/80 text-slate-300 border-slate-700 hover:border-slate-500 hover:bg-slate-800"
                }`}
              >
                {b}
              </button>
            ))}
          </div>
        </div>

        {/* Inputs Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {/* Marca */}
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
              Marca <span className="text-amber-400">*</span>
            </label>
            <div className="relative">
              <input
                type="text"
                placeholder="Ej. SEAT, Audi, Toyota..."
                value={brand}
                onChange={(e) => {
                  setBrand(e.target.value);
                  if (errors.brand) setErrors((prev) => ({ ...prev, brand: "" }));
                }}
                className={`w-full bg-slate-800/80 border rounded-2xl px-4 py-3.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all ${
                  errors.brand ? "border-rose-500" : "border-slate-700"
                }`}
              />
              <Tag className="w-4 h-4 text-slate-500 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
            {errors.brand && (
              <p className="text-xs text-rose-400 mt-1.5">{errors.brand}</p>
            )}
          </div>

          {/* Modelo */}
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
              Modelo <span className="text-amber-400">*</span>
            </label>
            <div className="relative">
              <input
                type="text"
                placeholder="Ej. León 1.6 TDI, Golf, Corolla..."
                value={model}
                onChange={(e) => {
                  setModel(e.target.value);
                  if (errors.model) setErrors((prev) => ({ ...prev, model: "" }));
                }}
                className={`w-full bg-slate-800/80 border rounded-2xl px-4 py-3.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all ${
                  errors.model ? "border-rose-500" : "border-slate-700"
                }`}
              />
              <Car className="w-4 h-4 text-slate-500 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
            {errors.model && (
              <p className="text-xs text-rose-400 mt-1.5">{errors.model}</p>
            )}
          </div>

          {/* Año */}
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
              Año de fabricación <span className="text-amber-400">*</span>
            </label>
            <div className="relative">
              <input
                type="number"
                min="1970"
                max="2035"
                value={year}
                onChange={(e) => {
                  setYear(e.target.value);
                  if (errors.year) setErrors((prev) => ({ ...prev, year: "" }));
                }}
                className={`w-full bg-slate-800/80 border rounded-2xl px-4 py-3.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all ${
                  errors.year ? "border-rose-500" : "border-slate-700"
                }`}
              />
              <Calendar className="w-4 h-4 text-slate-500 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
            {errors.year && (
              <p className="text-xs text-rose-400 mt-1.5">{errors.year}</p>
            )}
          </div>

          {/* Matrícula */}
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
              Matrícula <span className="text-amber-400">*</span>
            </label>
            <div className="relative">
              <div className="absolute left-2 top-1/2 -translate-y-1/2 bg-blue-700 text-white rounded-lg px-2 py-1 text-[10px] font-black tracking-widest flex items-center gap-1 border border-blue-600 shadow-sm pointer-events-none">
                <span>🇪🇺</span>
                <span>E</span>
              </div>
              <input
                type="text"
                placeholder="1234 ABC"
                value={plate}
                onChange={(e) => {
                  setPlate(e.target.value.toUpperCase());
                  if (errors.plate) setErrors((prev) => ({ ...prev, plate: "" }));
                }}
                className={`w-full bg-slate-800/80 border rounded-2xl pl-16 pr-4 py-3.5 text-sm font-mono font-bold tracking-widest text-amber-300 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all ${
                  errors.plate ? "border-rose-500" : "border-slate-700"
                }`}
              />
              <Hash className="w-4 h-4 text-slate-500 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
            {errors.plate && (
              <p className="text-xs text-rose-400 mt-1.5">{errors.plate}</p>
            )}
          </div>
        </div>

        {/* Submit */}
        <div className="pt-4 flex justify-end">
          <button
            type="submit"
            className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-bold text-sm tracking-wide shadow-lg shadow-orange-500/25 hover:from-amber-400 hover:to-orange-400 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3"
          >
            <span>Continuar a Avería / Síntoma</span>
            <ArrowRight className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>
      </form>
    </div>
  );
}
