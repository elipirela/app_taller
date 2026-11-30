import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServer } from "@/lib/supabase/server";
import { appointmentsStore, StoredAppointment } from "@/lib/store/appointments-store";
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

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function mapDbRowToStoredAppointment(row: any): StoredAppointment {
  return {
    id: row.id,
    tracking_id: row.tracking_id,
    appointment_date: row.appointment_date,
    appointment_time: row.appointment_time?.slice(0, 5) || "09:00",
    status: row.status,
    estimated_price_min: Number(row.estimated_price_min) || 60,
    estimated_price_max: Number(row.estimated_price_max) || 120,
    symptom_description: row.symptom_description,
    service: {
      name: row.service?.name || "Servicio General",
      category: row.service?.category || "Mantenimiento",
    },
    vehicle: {
      brand: row.vehicle?.brand || "Vehículo",
      model: row.vehicle?.model || "Estándar",
      year: Number(row.vehicle?.year) || 2020,
      plate: row.vehicle?.plate || "0000 AAA",
    },
    client: {
      name: row.client?.name || "Cliente Particular",
      phone: row.client?.phone || "600000000",
    },
  };
}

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
    const body = await req.json().catch(() => null);
    const status = body?.status as AppointmentStatus | undefined;
    const rawFinalPrice = body?.finalPrice;

    if (!status || !ALLOWED_STATUSES.includes(status)) {
      return NextResponse.json(
        { error: "Estado no válido para el taller mecánico" },
        { status: 400 }
      );
    }

    let parsedFinalPrice: number | undefined;
    if (rawFinalPrice !== undefined && rawFinalPrice !== null && rawFinalPrice !== "") {
      const numericPrice = Number(rawFinalPrice);
      if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
        return NextResponse.json(
          { error: "El importe final debe ser un número positivo." },
          { status: 400 }
        );
      }
      parsedFinalPrice = numericPrice;
    }

    // Buscar en store local primero (cubre registros demo y caché reciente)
    let appointmentItem = Array.from(appointmentsStore.values()).find(
      (a) => a.id === id || a.tracking_id === id.toUpperCase()
    );

    // Actualizar en Supabase si el identificador es UUID o Tracking ID
    const isUuid = UUID_REGEX.test(id);
    const isTracking = /^[A-Z]{2}-\d{2}-/i.test(id);
    if (isUuid || isTracking) {
      try {
        const supabase = getSupabaseServer();
        const updatePayload: Record<string, unknown> = { status };
        if (status === "LISTO" && parsedFinalPrice !== undefined) {
          updatePayload.estimated_price_max = parsedFinalPrice;
        }

        const query = supabase
          .from("appointments")
          .update(updatePayload)
          .eq(isUuid ? "id" : "tracking_id", isUuid ? id : id.toUpperCase())
          .select(`
            id,
            tracking_id,
            appointment_date,
            appointment_time,
            status,
            estimated_price_min,
            estimated_price_max,
            symptom_description,
            service:service_catalog(name, category),
            vehicle:vehicles(brand, model, year, plate),
            client:clients(name, phone)
          `)
          .maybeSingle();

        const { data: updatedRow, error: dbError } = await query;
        if (dbError) {
          console.warn("Aviso: Supabase update devolvió error:", dbError.message);
        } else if (updatedRow) {
          appointmentItem = mapDbRowToStoredAppointment(updatedRow);
        }
      } catch (err) {
        console.warn("Aviso: Supabase update falló, manteniendo consistencia en store:", err);
      }
    }

    if (!appointmentItem) {
      return NextResponse.json(
        { error: "No se encontró la cita solicitada." },
        { status: 404 }
      );
    }

    // Sincronizar store en memoria
    appointmentItem.status = status;
    if (parsedFinalPrice !== undefined) {
      appointmentItem.estimated_price_max = parsedFinalPrice;
    }
    appointmentsStore.set(appointmentItem.tracking_id, appointmentItem);

    // Notificación automática si el estado pasa a "LISTO"
    let whatsappResult = null;
    if (status === "LISTO") {
      const priceToCharge =
        parsedFinalPrice ??
        appointmentItem.estimated_price_max ??
        appointmentItem.estimated_price_min ??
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
