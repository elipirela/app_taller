"use client";

import React from "react";
import { CheckCircle2, MessageSquare, ExternalLink, X, Clock } from "lucide-react";
import { WhatsAppNotificationResult } from "@/lib/services/whatsapp-service";

interface NotificationToastProps {
  notification: WhatsAppNotificationResult;
  onClose: () => void;
}

export function NotificationToast({
  notification,
  onClose,
}: NotificationToastProps) {
  return (
    <div className="fixed bottom-6 right-6 z-50 max-w-md w-full bg-slate-900 border-2 border-emerald-500 rounded-3xl p-5 shadow-2xl shadow-emerald-500/20 animate-in slide-in-from-bottom-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
            <MessageSquare className="w-5 h-5 fill-emerald-500 text-slate-950" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="font-bold text-white text-sm">
                ¡Notificación de WhatsApp Disparada!
              </h4>
              <span className="text-[10px] font-mono bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-500/20 font-bold">
                {notification.dispatchedInMs} ms
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              El cliente ha sido avisado automáticamente con el importe final y horario de recogida.
            </p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between gap-3 text-xs">
        <span className="text-emerald-400 font-semibold flex items-center gap-1">
          <Clock className="w-3.5 h-3.5" />
          Métrica ODD cumplida (&lt; 15s)
        </span>

        <a
          href={notification.directWhatsAppUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="px-3.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold flex items-center gap-1.5 transition-all shadow-sm"
        >
          <span>Abrir WhatsApp</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
}
