"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";

export function MechanicLogoutButton() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogout = async () => {
    setLoading(true);
    try {
      await fetch("/api/mechanic/auth", { method: "DELETE" });
    } catch {
      // Redirect even if network fails
    } finally {
      router.push("/taller/login");
      router.refresh();
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={loading}
      title="Cerrar sesión del taller"
      className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-rose-500/20 hover:text-rose-300 hover:border-rose-500/40 text-slate-300 font-medium text-xs flex items-center gap-1.5 transition-colors border border-slate-700 disabled:opacity-50"
    >
      <LogOut className="w-3.5 h-3.5" />
      <span className="hidden sm:inline">Salir</span>
    </button>
  );
}
