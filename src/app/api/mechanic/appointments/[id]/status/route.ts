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

    const demoMode = process.env.ENABLE_DEMO_DATA === "true" && process.env.NODE_ENV !== "production";
    const isUuid = UUID_REGEX.test(id);
    const isTracking = /^[A-Z]{2}-\d{2}-/i.test(id);
    let appointmentItem: StoredAppointment | undefined;

    const demoItem = demoMode
      ? Array.from(appointmentsStore.values()).find((a) => a.id === id || a.tracking_id === id.toUpperCase())
      : undefined;

    if (demoItem) {
      // Solo datos de demostración locales: nunca en producción
      demoItem.status = status;
      if (parsedFinalPrice !== undefined) demoItem.estimated_price_max = parsedFinalPrice;
      appointmentItem = demoItem;
    } else {
      if (!isUuid && !isTracking) {
        return NextResponse.json({ error: "No se encontró la cita solicitada." }, { status: 404 });
      }

      const updatePayload: Record<string, unknown> = { status };
      if (status === "LISTO" && parsedFinalPrice !== undefined) {
        updatePayload.estimated_price_max = parsedFinalPrice;
      }

      let updatedRow: Record<string, unknown> | null = null;
      let dbError: unknown = null;
      try {
        const supabase = getSupabaseServer();
        const result = await supabase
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
        updatedRow = result.data;
        dbError = result.error;
      } catch (err) {
        dbError = err;
      }

      if (dbError) {
        console.warn("Aviso: no se pudo actualizar la cita en Supabase.");
        return NextResponse.json(
          { error: "No se pudo actualizar la cita. Intentá nuevamente." },
          { status: 503 }
        );
      }
      if (!updatedRow) {
        return NextResponse.json({ error: "No se encontró la cita solicitada." }, { status: 404 });
      }
      appointmentItem = mapDbRowToStoredAppointment(updatedRow);
    }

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
