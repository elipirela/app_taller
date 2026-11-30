import { NextResponse } from "next/server";
import { getSupabaseServer } from "@/lib/supabase/server";
import { appointmentsStore, StoredAppointment } from "@/lib/store/appointments-store";
import { verifyMechanicSession } from "@/lib/auth/mechanic-auth";

export async function GET() {
  const isAuth = await verifyMechanicSession();
  if (!isAuth) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const appointmentsList: StoredAppointment[] = [];

  // 1. Cargar desde Supabase (única fuente de verdad)
  try {
    const supabase = getSupabaseServer();
    const { data, error } = await supabase
      .from("appointments")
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
      .order("created_at", { ascending: false });

    if (error) throw error;
    if (data) {
      data.forEach((item: any) => {
        appointmentsList.push({
          id: item.id,
          tracking_id: item.tracking_id,
          appointment_date: item.appointment_date,
          appointment_time: item.appointment_time?.slice(0, 5) || "09:00",
          status: item.status,
          estimated_price_min: Number(item.estimated_price_min) || 60,
          estimated_price_max: Number(item.estimated_price_max) || 120,
          symptom_description: item.symptom_description,
          service: {
            name: item.service?.name || "Servicio General",
            category: item.service?.category || "Mantenimiento",
          },
          vehicle: {
            brand: item.vehicle?.brand || "Vehículo",
            model: item.vehicle?.model || "Estándar",
            year: Number(item.vehicle?.year) || 2020,
            plate: item.vehicle?.plate || "0000 AAA",
          },
          client: {
            name: item.client?.name || "Cliente Particular",
            phone: item.client?.phone || "600000000",
          },
        });
      });
    }
  } catch {
    console.warn("Aviso: no se pudieron cargar las citas desde Supabase.");
    return NextResponse.json({ error: "No se pudieron cargar las citas." }, { status: 503 });
  }

  const demoMode = process.env.ENABLE_DEMO_DATA === "true" && process.env.NODE_ENV !== "production";

  // 2. Modo demo local: fusionar con el store en memoria (nunca en producción)
  if (demoMode) {
    appointmentsStore.forEach((stored) => {
      if (!appointmentsList.some((a) => a.tracking_id === stored.tracking_id)) {
        appointmentsList.push(stored);
      }
    });
  }

  // 3. Si no hay citas aún, sembrar 4 vehículos activos con distintos estados
  // para que el mecánico pueda probar el flujo Kanban inmediatamente
  if (demoMode && appointmentsList.length === 0) {
    const demoVehicles: StoredAppointment[] = [
      {
        id: "demo-1",
        tracking_id: "TL-26-8A3X",
        appointment_date: new Date().toISOString().slice(0, 10),
        appointment_time: "09:30",
        status: "AGENDADO",
        estimated_price_min: 85,
        estimated_price_max: 160,
        symptom_description: "Chirrido metálico persistente al frenar suavemente",
        service: { name: "Pastillas de Freno Delanteras", category: "Frenos" },
        vehicle: { brand: "Volkswagen", model: "Golf 1.6 TDI", year: 2019, plate: "4589 KPL" },
        client: { name: "Carlos García", phone: "612345678" },
      },
      {
        id: "demo-2",
        tracking_id: "TL-26-9B2Y",
        appointment_date: new Date().toISOString().slice(0, 10),
        appointment_time: "10:30",
        status: "EN_TALLER",
        estimated_price_min: 65,
        estimated_price_max: 110,
        symptom_description: "Mantenimiento anual de 60.000 km",
        service: { name: "Cambio de Aceite y Filtro", category: "Mantenimiento" },
        vehicle: { brand: "SEAT", model: "León FR", year: 2021, plate: "8912 LMN" },
        client: { name: "Laura Martínez", phone: "678901234" },
      },
      {
        id: "demo-3",
        tracking_id: "TL-26-3C7Z",
        appointment_date: new Date().toISOString().slice(0, 10),
        appointment_time: "11:30",
        status: "DIAGNOSTICO",
        estimated_price_min: 35,
        estimated_price_max: 60,
        symptom_description: "Testigo de motor encendido en cuadro",
        service: { name: "Diagnóstico Electrónico OBD2", category: "Diagnóstico" },
        vehicle: { brand: "Peugeot", model: "308 PureTech", year: 2020, plate: "1234 HJK" },
        client: { name: "Marcos Rubio", phone: "654321098" },
      },
      {
        id: "demo-4",
        tracking_id: "TL-26-4D8W",
        appointment_date: new Date().toISOString().slice(0, 10),
        appointment_time: "08:30",
        status: "EN_REPARACION",
        estimated_price_min: 95,
        estimated_price_max: 180,
        symptom_description: "No arranca en frío por las mañanas",
        service: { name: "Cambio de Batería 12V", category: "Electricidad" },
        vehicle: { brand: "Toyota", model: "Corolla Hybrid", year: 2022, plate: "9876 MNB" },
        client: { name: "Elena Sanz", phone: "699887766" },
      },
    ];

    demoVehicles.forEach((v) => {
      appointmentsStore.set(v.tracking_id, v);
      appointmentsList.push(v);
    });
  }

  return NextResponse.json({ appointments: appointmentsList });
}
