import { NextResponse } from "next/server";
import { getSupabaseServer } from "@/lib/supabase/server";
import { DEFAULT_SERVICES } from "@/lib/constants/services";

export async function GET() {
  try {
    const supabase = getSupabaseServer();
    const { data, error } = await supabase
      .from("service_catalog")
      .select("*")
      .eq("active", true)
      .order("category", { ascending: true });

    if (error || !data || data.length === 0) {
      // Si la tabla aún no se ha creado o está vacía, devolvemos el catálogo predeterminado
      return NextResponse.json({ services: DEFAULT_SERVICES, source: "fallback" });
    }

    return NextResponse.json({ services: data, source: "database" });
  } catch (err) {
    console.warn("Using fallback service catalog:", err);
    return NextResponse.json({ services: DEFAULT_SERVICES, source: "fallback" });
  }
}
