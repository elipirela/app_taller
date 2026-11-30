import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServer } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/mechanic-auth";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await requireRole("ADMIN");
  if (!session) return NextResponse.json({ error: "Prohibido" }, { status: 403 });
  try {
    const { id } = await params;
    const body = await req.json();
    const update: Record<string, unknown> = {};
    if (body.name !== undefined) update.name = body.name;
    if (body.category !== undefined) update.category = body.category;
    if (body.description !== undefined) update.description = body.description;
    if (body.price_min !== undefined) update.price_min = Number(body.price_min);
    if (body.price_max !== undefined) update.price_max = Number(body.price_max);
    if (body.estimated_minutes !== undefined) update.estimated_minutes = Number(body.estimated_minutes);
    if (body.active !== undefined) update.active = body.active;
    if (
      update.price_min !== undefined && update.price_max !== undefined &&
      Number(update.price_min) > Number(update.price_max)
    ) {
      return NextResponse.json({ error: "Datos del servicio inválidos." }, { status: 400 });
    }
    const supabase = getSupabaseServer();
    const { data, error } = await supabase
      .from("service_catalog")
      .update(update)
      .eq("id", id)
      .select()
      .single();
    if (error) return NextResponse.json({ error: "No se encontró el servicio." }, { status: 404 });
    return NextResponse.json({ success: true, service: data });
  } catch {
    return NextResponse.json({ error: "Error procesando la solicitud." }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await requireRole("ADMIN");
  if (!session) return NextResponse.json({ error: "Prohibido" }, { status: 403 });
  try {
    const { id } = await params;
    const supabase = getSupabaseServer();
    const { error } = await supabase.from("service_catalog").delete().eq("id", id);
    if (error) {
      if (error.code === "23503") {
        return NextResponse.json({ error: "El servicio tiene citas asociadas." }, { status: 409 });
      }
      return NextResponse.json({ error: "No se pudo eliminar el servicio." }, { status: 500 });
    }
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Error procesando la solicitud." }, { status: 500 });
  }
}
