import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServer } from "@/lib/supabase/server";

const WORKSHOP_HOURS = [
  "08:30",
  "09:30",
  "10:30",
  "11:30",
  "12:30",
  "15:00",
  "16:00",
  "17:00",
  "18:00",
];

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const dateStr = searchParams.get("date");

  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return NextResponse.json({ error: "Fecha inválida. Usa el formato YYYY-MM-DD." }, { status: 400 });
  }

  const [year, month, day] = dateStr.split("-").map(Number);
  const selectedDate = new Date(dateStr + "T00:00:00");
  if (
    Number.isNaN(selectedDate.getTime()) ||
    selectedDate.getFullYear() !== year ||
    selectedDate.getMonth() + 1 !== month ||
    selectedDate.getDate() !== day
  ) {
    return NextResponse.json({ error: "La fecha indicada no es válida." }, { status: 400 });
  }

  const now = new Date();
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  if (dateStr < todayStr) {
    return NextResponse.json({
      date: dateStr,
      closed: true,
      message: "No es posible agendar citas en fechas pasadas.",
      slots: [],
    });
  }
  const dayOfWeek = selectedDate.getDay(); // 0 is Sunday, 6 is Saturday

  // Domingos cerrado
  if (dayOfWeek === 0) {
    return NextResponse.json({
      date: dateStr,
      closed: true,
      message: "El taller permanece cerrado los domingos.",
      slots: [],
    });
  }

  // Sábados solo media jornada
  const availableBaseHours = dayOfWeek === 6 ? WORKSHOP_HOURS.slice(0, 4) : WORKSHOP_HOURS;

  let bookedSlots: string[] = [];
  try {
    const supabase = getSupabaseServer();
    const { data } = await supabase
      .from("appointments")
      .select("appointment_time")
      .eq("appointment_date", dateStr)
      .neq("status", "CANCELADO");

    if (data) {
      bookedSlots = data.map((row) => (row.appointment_time as string).slice(0, 5));
    }
  } catch {
    // Si la tabla no está creada aún, ningún slot bloqueado
  }

  const slots = availableBaseHours.map((time) => ({
    time,
    available: !bookedSlots.includes(time),
  }));

  return NextResponse.json({
    date: dateStr,
    closed: false,
    slots,
  });
}
