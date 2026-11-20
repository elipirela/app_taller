import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServer } from "@/lib/supabase/server";
import { DEFAULT_SERVICES } from "@/lib/constants/services";
import { interpretSymptomWithAI } from "@/lib/ai/interpret-symptom";
import type { ServiceCatalogItem } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { symptom, vehicle } = body;

    if (!symptom || typeof symptom !== "string" || symptom.trim().length < 3) {
      return NextResponse.json(
        { error: "Por favor describe el síntoma con al menos 3 caracteres." },
        { status: 400 }
      );
    }

    // Obtener catálogo
    let catalog: ServiceCatalogItem[] = DEFAULT_SERVICES;
    try {
      const supabase = getSupabaseServer();
      const { data } = await supabase
        .from("service_catalog")
        .select("*")
        .eq("active", true);
      if (data && data.length > 0) {
        catalog = data;
      }
    } catch {
      // Ignorar error y usar DEFAULT_SERVICES
    }

    const analysis = await interpretSymptomWithAI(
      symptom,
      vehicle || { brand: "Vehículo", model: "Estándar", year: 2020 },
      catalog
    );

    return NextResponse.json({ analysis });
  } catch (error) {
    console.error("Error in /api/interpret-symptom:", error);
    return NextResponse.json(
      { error: "No se pudo interpretar el síntoma en este momento." },
      { status: 500 }
    );
  }
}
