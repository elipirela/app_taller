import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServer } from "@/lib/supabase/server";
import { generateTrackingId } from "@/lib/tracking-id";
import { BookingRequestSchema } from "@/lib/types";

export async function POST(req: NextRequest) {
  const parsed = BookingRequestSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Datos de reserva inválidos." }, { status: 400 });
  const { vehicle, service, booking } = parsed.data;
  const trackingId = generateTrackingId();
  try {
    const { data, error } = await getSupabaseServer().rpc("book_reception", {
      p_service: service.serviceId, p_tracking: trackingId,
      p_brand: vehicle.brand, p_model: vehicle.model, p_year: vehicle.year, p_plate: vehicle.plate,
      p_name: booking.clientName, p_phone: booking.clientPhone, p_email: booking.clientEmail || null,
      p_symptom: booking.symptomDescription || null, p_date: booking.date, p_time: booking.time,
    });
    if (error?.code === "23505" && error.message.includes('"appointments_active_slot_unique"')) {
      return NextResponse.json({ error: "Ese horario ya no está disponible. Elegí otro." }, { status: 409 });
    }
    if (error?.code === "22023" || error?.code === "22007" || error?.code === "22008") {
      return NextResponse.json({ error: "El servicio o el horario no está disponible." }, { status: 400 });
    }
    if (error || !data?.id) throw new Error("Booking write failed");
    return NextResponse.json({ success: true, trackingId, appointmentId: data.id, dbSaved: true, summary: {
      vehicle: `${vehicle.brand} ${vehicle.model} (${vehicle.year}) - ${vehicle.plate}`,
      service: data.name, category: data.category, priceMin: data.price_min, priceMax: data.price_max,
      date: booking.date, time: booking.time, clientName: booking.clientName, clientPhone: booking.clientPhone,
    } });
  } catch {
    return NextResponse.json({ error: "No se pudo guardar la cita. Intentá nuevamente más tarde." }, { status: 503 });
  }
}
