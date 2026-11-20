import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServer } from "@/lib/supabase/server";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const trackingId = id.toUpperCase().trim();
    const { data: appointment, error } = await getSupabaseServer()
      .from("appointments")
      .select("tracking_id, status")
      .eq("tracking_id", trackingId)
      .maybeSingle();
    if (error) throw error;

    if (appointment) {
      return NextResponse.json({
        appointment: { tracking_id: appointment.tracking_id, status: appointment.status },
      });
    }

    return NextResponse.json(
      { error: "No se encontró ninguna cita con ese código de seguimiento." },
      { status: 404 }
    );
  } catch {
    console.error("Could not look up an appointment in Supabase.");
    return NextResponse.json(
      { error: "Error consultando el código de seguimiento." },
      { status: 500 }
    );
  }
}
