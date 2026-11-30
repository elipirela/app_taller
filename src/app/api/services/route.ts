import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServer } from "@/lib/supabase/server";
import { DEFAULT_SERVICES } from "@/lib/constants/services";
import { requireRole } from "@/lib/auth/mechanic-auth";

export async function GET() {
  try {
    const supabase = getSupabaseServer();
    const { data, error } = await supabase
      .from("service_catalog")
      .select("*")
      .eq("active", true)
      .order("category", { ascending: true });

    if (error || !data || data.length === 0) {
      return NextResponse.json({ services: DEFAULT_SERVICES, source: "fallback" });
    }

    return NextResponse.json({ services: data, source: "database" });
  } catch {
    return NextResponse.json({ services: DEFAULT_SERVICES, source: "fallback" });
  }
}

export async function POST(req: NextRequest) {
  const session = await requireRole("ADMIN");
  if (!session) return NextResponse.json({ error: "Prohibido" }, { status: 403 });
  try {
    const body = await req.json();
    const priceMin = Number(body.price_min);
    const priceMax = Number(body.price_max);
    const minutes = Number(body.estimated_minutes);
    if (
      !body.name || !body.category || !Number.isFinite(priceMin) || !Number.isFinite(priceMax) ||
      priceMin < 0 || priceMax < priceMin || !Number.isFinite(minutes) || minutes <= 0
    ) {
      return NextResponse.json({ error: "Datos del servicio inválidos." }, { status: 400 });
    }
    const supabase = getSupabaseServer();
    const { data, error } = await supabase
      .from("service_catalog")
      .insert({
        name: body.name,
        category: body.category,
        description: body.description ?? null,
        price_min: priceMin,
        price_max: priceMax,
        estimated_minutes: minutes,
        active: body.active ?? true,
      })
      .select()
      .single();
    if (error) return NextResponse.json({ error: "No se pudo crear el servicio." }, { status: 500 });
    return NextResponse.json({ success: true, service: data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Error procesando la solicitud." }, { status: 500 });
  }
}
