import { createOpenAI } from "@ai-sdk/openai";
import { generateObject } from "ai";
import { z } from "zod";
import type { ServiceCatalogItem } from "../types";

export interface SymptomAnalysisResult {
  serviceId: string;
  serviceName: string;
  category: string;
  urgency: "BAJA" | "MEDIA" | "ALTA" | "CRITICA";
  explanation: string;
  suggestedCheck: string;
  priceMin: number;
  priceMax: number;
}

export async function interpretSymptomWithAI(
  symptom: string,
  vehicleInfo: { brand: string; model: string; year: number },
  catalog: ServiceCatalogItem[]
): Promise<SymptomAnalysisResult | null> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    console.warn("OPENROUTER_API_KEY not configured, using fallback interpretation");
    return fallbackInterpretation(symptom, catalog);
  }

  const openrouter = createOpenAI({
    baseURL: "https://openrouter.ai/api/v1",
    apiKey: apiKey,
  });

  const catalogSummary = catalog
    .map(
      (s) =>
        `- ID: ${s.id} | Servicio: ${s.name} | Cat: ${s.category} | Precio: ${s.price_min}-${s.price_max}€ | Desc: ${s.description}`
    )
    .join("\n");

  const prompt = `
Eres un Jefe de Taller Mecánico experto y empático.
Un cliente ha descrito una avería o síntoma de su vehículo. Tu labor es:
1. Analizar el síntoma en relación al vehículo (${vehicleInfo.brand} ${vehicleInfo.model} ${vehicleInfo.year}).
2. Mapear el síntoma al servicio MÁS APROPIADO de nuestra lista de catálogo disponible. Si no hay uno exacto, elige el que mejor contenga la reparación o el diagnóstico OBD2.
3. Evaluar el nivel de urgencia para la seguridad del vehículo.
4. Redactar una explicación clara y tranquilizadora para el cliente en español.

LISTA DE SERVICIOS DEL CATÁLOGO:
${catalogSummary}

DESCRIPCIÓN DEL SÍNTOMA DEL CLIENTE:
"${symptom}"
`;

  try {
    const modelName = process.env.OPENROUTER_MODEL || "google/gemini-2.0-flash-001";
    const { object } = await generateObject({
      model: openrouter(modelName),
      schema: z.object({
        selectedServiceId: z.string().describe("El ID del servicio del catálogo seleccionado"),
        urgency: z.enum(["BAJA", "MEDIA", "ALTA", "CRITICA"]),
        explanation: z
          .string()
          .describe(
            "Explicación breve de 2-3 frases para el cliente de la causa más probable y por qué este servicio es el indicado"
          ),
        suggestedCheck: z
          .string()
          .describe("Consejo rápido de lo que el mecánico revisará primero"),
      }),
      prompt,
    });

    const matchedService = catalog.find((s) => s.id === object.selectedServiceId);
    if (matchedService) {
      return {
        serviceId: matchedService.id,
        serviceName: matchedService.name,
        category: matchedService.category,
        urgency: object.urgency,
        explanation: object.explanation,
        suggestedCheck: object.suggestedCheck,
        priceMin: matchedService.price_min,
        priceMax: matchedService.price_max,
      };
    }

    return fallbackInterpretation(symptom, catalog);
  } catch (error) {
    console.error("Error calling OpenRouter AI:", error);
    return fallbackInterpretation(symptom, catalog);
  }
}

// Fallback determinista en caso de corte o sin conexión externa
function fallbackInterpretation(
  symptom: string,
  catalog: ServiceCatalogItem[]
): SymptomAnalysisResult {
  const lower = symptom.toLowerCase();

  let matched = catalog.find((s) => {
    if (lower.includes("freno") || lower.includes("pastilla") || lower.includes("chirrido") || lower.includes("disco")) {
      return s.name.toLowerCase().includes("freno");
    }
    if (lower.includes("aceite") || lower.includes("filtro") || lower.includes("mantenimiento") || lower.includes("revision")) {
      return s.name.toLowerCase().includes("aceite");
    }
    if (lower.includes("bateria") || lower.includes("arranca") || lower.includes("batería")) {
      return s.name.toLowerCase().includes("batería");
    }
    if (lower.includes("aire") || lower.includes("calor") || lower.includes("clima") || lower.includes("enfria")) {
      return s.name.toLowerCase().includes("aire acondicionado");
    }
    if (lower.includes("correa") || lower.includes("distribucion") || lower.includes("distribución") || lower.includes("bomba")) {
      return s.name.toLowerCase().includes("distribución");
    }
    if (lower.includes("embrague") || lower.includes("marcha") || lower.includes("patina")) {
      return s.name.toLowerCase().includes("embrague");
    }
    if (lower.includes("amortiguador") || lower.includes("suspension") || lower.includes("bache") || lower.includes("golpeteo")) {
      return s.name.toLowerCase().includes("amortiguadores");
    }
    if (lower.includes("luces") || lower.includes("alternador") || lower.includes("carga")) {
      return s.name.toLowerCase().includes("alternador");
    }
    return false;
  });

  if (!matched) {
    // Si no coincide con ninguno, asignar Diagnóstico OBD2 o el primero
    matched =
      catalog.find((s) => s.name.toLowerCase().includes("diagnóstico") || s.name.toLowerCase().includes("obd2")) ||
      catalog[0];
  }

  return {
    serviceId: matched.id,
    serviceName: matched.name,
    category: matched.category,
    urgency: "MEDIA",
    explanation:
      "Según el síntoma que has descrito, la causa más probable requiere una inspección especializada y este servicio cubrirá la resolución principal o diagnóstico preliminar.",
    suggestedCheck: "El mecánico realizará una prueba funcional inicial al recepcionar tu vehículo.",
    priceMin: matched.price_min,
    priceMax: matched.price_max,
  };
}
