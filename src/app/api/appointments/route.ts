import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServer } from "@/lib/supabase/server";
import { generateTrackingId } from "@/lib/utils";
import type { CompleteBookingPayload } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const payload: CompleteBookingPayload = await req.json();
    const { vehicle, service, booking } = payload;

    if (!vehicle || !service || !booking) {
      return NextResponse.json(
        { error: "Datos incompletos para procesar la reserva." },
        { status: 400 }
      );
    }

    if (!booking.clientName || !booking.clientPhone || !booking.date || !booking.time) {
      return NextResponse.json(
        { error: "Nombre, teléfono, fecha y hora son obligatorios." },
        { status: 400 }
      );
    }

    const trackingId = generateTrackingId();
    const supabase = getSupabaseServer();

    let clientId: string | null = null;
    let vehicleId: string | null = null;
    let appointmentId: string;

    try {
      // 1. Obtener o crear cliente
      const { data: existingClient } = await supabase
        .from("clients")
        .select("id")
        .eq("phone", booking.clientPhone.trim())
        .maybeSingle();

      if (existingClient?.id) {
        clientId = existingClient.id;
      } else {
        const { data: newClient, error: clientError } = await supabase
          .from("clients")
          .insert({
            name: booking.clientName.trim(),
            phone: booking.clientPhone.trim(),
            email: booking.clientEmail?.trim() || null,
          })
          .select("id")
          .single();

        if (clientError) throw clientError;
        clientId = newClient.id;
      }

      // 2. Obtener o crear vehículo
      const normalizedPlate = vehicle.plate.toUpperCase().replace(/\s+/g, "");
      const { data: existingVehicle } = await supabase
        .from("vehicles")
        .select("id")
        .eq("plate", normalizedPlate)
        .maybeSingle();

      if (existingVehicle?.id) {
        vehicleId = existingVehicle.id;
      } else {
        const { data: newVehicle, error: vehicleError } = await supabase
          .from("vehicles")
          .insert({
            client_id: clientId,
            plate: normalizedPlate,
            brand: vehicle.brand.trim(),
            model: vehicle.model.trim(),
            year: Number(vehicle.year),
          })
          .select("id")
          .single();

        if (vehicleError) throw vehicleError;
        vehicleId = newVehicle.id;
      }

      // 3. Resolver ID del servicio (si es un id de fallback o no existe, verificar en service_catalog)
      let resolvedServiceId = service.serviceId;
      const { data: serviceInDb } = await supabase
        .from("service_catalog")
        .select("id")
        .eq("id", resolvedServiceId)
        .maybeSingle();

      if (!serviceInDb) {
        // Buscar por nombre
        const { data: serviceByName } = await supabase
          .from("service_catalog")
          .select("id")
          .ilike("name", `%${service.serviceName}%`)
          .limit(1)
          .maybeSingle();

        if (serviceByName) {
          resolvedServiceId = serviceByName.id;
        } else {
          // Si no existe, crear el servicio en el catálogo
          const { data: insertedService } = await supabase
            .from("service_catalog")
            .insert({
              name: service.serviceName,
              category: service.category || "General",
              description: "Servicio generado desde reserva web",
              price_min: service.priceMin,
              price_max: service.priceMax,
              estimated_minutes: service.estimatedMinutes || 60,
              active: true,
            })
            .select("id")
            .single();

          if (insertedService) {
            resolvedServiceId = insertedService.id;
          }
        }
      }

      // 4. Crear la cita
      const { data: newAppointment, error: apptError } = await supabase
        .from("appointments")
        .insert({
          client_id: clientId,
          vehicle_id: vehicleId,
          service_id: resolvedServiceId,
          tracking_id: trackingId,
          symptom_description: booking.symptomDescription || null,
          estimated_price_min: service.priceMin,
          estimated_price_max: service.priceMax,
          appointment_date: booking.date,
          appointment_time: booking.time,
          status: "AGENDADO",
        })
        .select("id")
        .single();

      if (apptError?.code === "23505" && apptError.message.includes('"appointments_active_slot_unique"')) {
        return NextResponse.json(
          { error: "Ese horario ya no está disponible. Elegí otro." },
          { status: 409 }
        );
      }
      if (apptError) throw apptError;
      appointmentId = newAppointment.id;
    } catch {
      console.warn("Could not persist appointment in Supabase.");
      return NextResponse.json(
        { error: "No se pudo guardar la cita. Intentá nuevamente más tarde." },
        { status: 503 }
      );
    }

    return NextResponse.json({
      success: true,
      trackingId,
      appointmentId,
      dbSaved: true,
      summary: {
        vehicle: `${vehicle.brand} ${vehicle.model} (${vehicle.year}) - ${vehicle.plate.toUpperCase()}`,
        service: service.serviceName,
        category: service.category,
        priceMin: service.priceMin,
        priceMax: service.priceMax,
        date: booking.date,
        time: booking.time,
        clientName: booking.clientName,
        clientPhone: booking.clientPhone,
      },
    });
  } catch (error) {
    console.error("Error creating appointment:", error);
    return NextResponse.json(
      { error: "Error interno al procesar la cita." },
      { status: 500 }
    );
  }
}
