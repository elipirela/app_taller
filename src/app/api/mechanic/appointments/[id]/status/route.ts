import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServer } from "@/lib/supabase/server";
import { appointmentsStore } from "@/lib/store/appointments-store";
import { verifyMechanicSession } from "@/lib/auth/mechanic-auth";
import { sendWhatsAppNotification } from "@/lib/services/whatsapp-service";
import type { AppointmentStatus } from "@/lib/types";

const ALLOWED_STATUSES: AppointmentStatus[] = [
  "AGENDADO",
  "EN_TALLER",
  "DIAGNOSTICO",
  "EN_REPARACION",
  "LISTO",
  "ENTREGADO",
];

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const isAuth = await verifyMechanicSession();
  if (!isAuth) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  try {
    const { id } = await params;
    const { status, finalPrice } = await req.json();

    if (!ALLOWED_STATUSES.includes(status)) {
      return NextResponse.json(
        { error: "Estado no válido para el taller mecánico" },
        { status: 400 }
      );
    }

    // Buscar en store local para tener los datos del vehículo y cliente
    let appointmentItem = Array.from(appointmentsStore.values()).find(
      (a) => a.id === id || a.tracking_id === id.toUpperCase()
    );

    // Intentar actualizar en Supabase
    try {
      const supabase = getSupabaseServer();
      const updatePayload: Record<string, any> = { status };
      if (status === "LISTO" && finalPrice) {
        updatePayload.estimated_price_max = finalPrice;
      }

      await supabase
        .from("appointments")
        .update(updatePayload)
        .or(`id.eq.${id},tracking_id.eq.${id.toUpperCase()}`);
    } catch (err) {
      console.warn("Aviso: Supabase update falló, manteniendo consistencia en store:", err);
    }

    // Actualizar en store en memoria
    if (appointmentItem) {
      appointmentItem.status = status;
      if (finalPrice) {
        appointmentItem.estimated_price_max = Number(finalPrice);
      }
      appointmentsStore.set(appointmentItem.tracking_id, appointmentItem);
    }

    // Notificación automática si el estado pasa a "LISTO"
    let whatsappResult = null;
    if (status === "LISTO" && appointmentItem) {
      const priceToCharge =
        finalPrice ||
        appointmentItem.estimated_price_max ||
        appointmentItem.estimated_price_min ||
        95;

      whatsappResult = await sendWhatsAppNotification({
        clientName: appointmentItem.client.name,
        clientPhone: appointmentItem.client.phone,
        vehicleBrand: appointmentItem.vehicle.brand,
        vehicleModel: appointmentItem.vehicle.model,
        vehiclePlate: appointmentItem.vehicle.plate,
        serviceName: appointmentItem.service.name,
        finalPrice: Number(priceToCharge),
        trackingId: appointmentItem.tracking_id,
      });
    }

    return NextResponse.json({
      success: true,
      status,
      appointment: appointmentItem,
      whatsappNotification: whatsappResult,
    });
  } catch (error) {
    console.error("Error actualizando estado en taller:", error);
    return NextResponse.json(
      { error: "Error interno al actualizar estado del vehículo" },
      { status: 500 }
    );
  }
}
