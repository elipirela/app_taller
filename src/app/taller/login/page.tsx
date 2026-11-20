"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, Wrench, ArrowRight, AlertCircle, ShieldAlert } from "lucide-react";

export default function MechanicLoginPage() {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleKeyPress = (num: string) => {
    if (pin.length < 4) {
      setPin((prev) => prev + num);
      setError("");
    }
  };

  const handleDelete = () => {
    setPin((prev) => prev.slice(0, -1));
    setError("");
  };

  const handleClear = () => {
    setPin("");
    setError("");
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (pin.length !== 4) {
      setError("Introduce los 4 dígitos del PIN");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/mechanic/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "PIN incorrecto");
      }

      router.push("/taller");
      router.refresh();
    } catch (err: any) {
      setError(err.message || "Error al verificar PIN");
      setPin("");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 max-w-sm w-full shadow-2xl text-center space-y-6">
        {/* Icon */}
        <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center mx-auto shadow-inner">
          <Lock className="w-8 h-8" />
        </div>

        <div>
          <h2 className="text-xl font-black text-white">Acceso del Taller</h2>
          <p className="text-xs text-slate-400 mt-1">
            Introduce el código PIN del equipo mecánico
          </p>
        </div>

        {/* PIN Indicators */}
        <div className="flex items-center justify-center gap-3 my-4">
          {[0, 1, 2, 3].map((idx) => {
            const hasDigit = pin.length > idx;
            return (
              <div
                key={idx}
                className={`w-11 h-12 rounded-xl flex items-center justify-center text-xl font-bold font-mono transition-all border ${
                  hasDigit
                    ? "bg-amber-500 text-slate-950 border-amber-400 scale-105 shadow-md shadow-amber-500/20"
                    : "bg-slate-800 text-slate-500 border-slate-700"
                }`}
              >
                {hasDigit ? "●" : ""}
              </div>
            );
          })}
        </div>

        {error && (
          <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex items-center justify-center gap-1.5">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Numpad */}
        <div className="grid grid-cols-3 gap-2.5">
          {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((num) => (
            <button
              key={num}
              type="button"
              onClick={() => handleKeyPress(num)}
              className="py-3 rounded-2xl bg-slate-800/80 hover:bg-slate-700 text-white font-mono font-bold text-lg active:scale-95 transition-all border border-slate-700/60 shadow-sm"
            >
              {num}
            </button>
          ))}
          <button
            type="button"
            onClick={handleClear}
            className="py-3 rounded-2xl bg-slate-800/40 hover:bg-slate-800 text-slate-400 font-semibold text-xs active:scale-95 transition-all border border-slate-800"
          >
            Borrar
          </button>
          <button
            type="button"
            onClick={() => handleKeyPress("0")}
            className="py-3 rounded-2xl bg-slate-800/80 hover:bg-slate-700 text-white font-mono font-bold text-lg active:scale-95 transition-all border border-slate-700/60 shadow-sm"
          >
            0
          </button>
          <button
            type="button"
            onClick={handleDelete}
            className="py-3 rounded-2xl bg-slate-800/40 hover:bg-slate-800 text-slate-400 font-semibold text-xs active:scale-95 transition-all border border-slate-800"
          >
            ←
          </button>
        </div>

        {/* Submit */}
        <button
          type="button"
          disabled={pin.length !== 4 || loading}
          onClick={() => handleSubmit()}
          className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-black text-xs uppercase tracking-wider hover:from-amber-400 hover:to-orange-400 transition-all flex items-center justify-center gap-2 shadow-lg shadow-orange-500/25 disabled:opacity-40"
        >
          <span>{loading ? "Comprobando..." : "Entrar al Taller"}</span>
          <ArrowRight className="w-4 h-4 stroke-[2.5]" />
        </button>

        <p className="text-[11px] text-slate-400">
          PIN predeterminado de demostración: <strong className="text-amber-400">1234</strong>
        </p>
      </div>
    </div>
  );
}
