"use client";

import React from "react";
import { StoredAppointment } from "@/lib/store/appointments-store";
import { VehicleCard } from "./vehicle-card";
import type { AppointmentStatus } from "@/lib/types";

interface KanbanColumnProps {
  status: AppointmentStatus;
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  badgeColor: string;
  appointments: StoredAppointment[];
  onAdvance: (appointment: StoredAppointment) => void;
  onRevert: (appointment: StoredAppointment) => void;
  isLoading?: boolean;
}

export function KanbanColumn({
  status,
  title,
  icon: Icon,
  color,
  badgeColor,
  appointments,
  onAdvance,
  onRevert,
  isLoading,
}: KanbanColumnProps) {
  return (
    <div className="flex flex-col min-w-[280px] sm:min-w-[320px] max-w-[340px] flex-1 bg-slate-950/60 border border-slate-800 rounded-3xl p-4 shadow-xl">
      {/* Column Header */}
      <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${color}`}>
            <Icon className="w-4 h-4" />
          </div>
          <h3 className="font-bold text-white text-xs tracking-wider uppercase">
            {title}
          </h3>
        </div>

        <span
          className={`px-2 py-0.5 rounded-full text-xs font-mono font-black ${badgeColor}`}
        >
          {appointments.length}
        </span>
      </div>

      {/* Cards List */}
      <div className="flex-1 space-y-3 overflow-y-auto max-h-[calc(100vh-280px)] pr-1 scrollbar-none">
        {appointments.length === 0 ? (
          <div className="py-10 text-center border-2 border-dashed border-slate-800/80 rounded-2xl p-4">
            <p className="text-xs text-slate-500 font-medium">Sin vehículos en esta fase</p>
          </div>
        ) : (
          appointments.map((appt) => (
            <VehicleCard
              key={appt.id || appt.tracking_id}
              appointment={appt}
              onAdvance={onAdvance}
              onRevert={onRevert}
              isLoading={isLoading}
            />
          ))
        )}
      </div>
    </div>
  );
}
