"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Wrench,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Search,
  Bot,
  Flame,
} from "lucide-react";
import type {
  ServiceCatalogItem,
  SelectedServiceData,
  VehicleData,
} from "@/lib/types";
import { formatCurrency } from "@/lib/utils";

interface ServiceStepProps {
  vehicle: VehicleData;
  initialService: SelectedServiceData | null;
  onNext: (service: SelectedServiceData, symptomDesc?: string) => void;
  onBack: () => void;
}

export function ServiceStep({
  vehicle,
  initialService,
  onNext,
  onBack,
}: ServiceStepProps) {
  const [activeTab, setActiveTab] = useState<"catalog" | "ai">("catalog");
  const [services, setServices] = useState<ServiceCatalogItem[]>([]);
  const [loadingServices, setLoadingServices] = useState(true);
  const [catalogError, setCatalogError] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("Todos");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedService, setSelectedService] = useState<ServiceCatalogItem | null>(
    null
  );

  // AI state
  const [symptomInput, setSymptomInput] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiResult, setAiResult] = useState<{
    serviceId: string;
    serviceName: string;
    category: string;
    urgency: "BAJA" | "MEDIA" | "ALTA" | "CRITICA";
    explanation: string;
    suggestedCheck: string;
    priceMin: number;
    priceMax: number;
  } | null>(null);
  const [aiError, setAiError] = useState("");

  // Load catalog on mount
  const loadCatalog = useCallback(async () => {
    setLoadingServices(true);
    setCatalogError("");
    try {
      const res = await fetch("/api/services");
      if (!res.ok) {
        throw new Error("No se pudo cargar el catálogo de servicios.");
      }
      const json = await res.json();
      if (json.services) {
        setServices(json.services);
        if (initialService) {
          const found = json.services.find(
            (s: ServiceCatalogItem) => s.id === initialService.serviceId
          );
          if (found) setSelectedService(found);
        }
      }
    } catch (err) {
      console.error("Error cargando catálogo:", err);
      setCatalogError("No pudimos cargar los servicios en este momento. Comprueba tu conexión e inténtalo de nuevo.");
    } finally {
      setLoadingServices(false);
    }
  }, [initialService]);

  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  const categories = [
    "Todos",
    ...Array.from(new Set(services.map((s) => s.category))),
  ];

  const filteredServices = services.filter((s) => {
    const matchesCategory =
      selectedCategory === "Todos" || s.category === selectedCategory;
    const matchesSearch =
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (s.description &&
        s.description.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const handleSelectCatalogItem = (service: ServiceCatalogItem) => {
    setSelectedService(service);
    setAiResult(null);
  };

  const handleInterpretSymptom = async () => {
    if (!symptomInput.trim() || symptomInput.trim().length < 5) {
      setAiError("Por favor describe con más detalle lo que le ocurre a tu vehículo.");
      return;
    }
    setAiError("");
    setIsAnalyzing(true);
    setAiResult(null);

    try {
      const res = await fetch("/api/interpret-symptom", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          symptom: symptomInput,
          vehicle,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Error al interpretar síntoma");
      }

      setAiResult(data.analysis);
      const matched = services.find((s) => s.id === data.analysis.serviceId);
      if (matched) {
        setSelectedService(matched);
      }
    } catch (err: unknown) {
      const error = err as Error;
      setAiError(error.message || "No pudimos conectar con el asistente de IA.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleProceed = () => {
    if (aiResult) {
      onNext(
        {
          serviceId: aiResult.serviceId,
          serviceName: aiResult.serviceName,
          category: aiResult.category,
          priceMin: aiResult.priceMin,
          priceMax: aiResult.priceMax,
          estimatedMinutes: 60,
          isAiSuggested: true,
          aiExplanation: aiResult.explanation,
        },
        symptomInput
      );
      return;
    }

    if (selectedService) {
      onNext({
        serviceId: selectedService.id,
        serviceName: selectedService.name,
        category: selectedService.category,
        priceMin: Number(selectedService.price_min),
        priceMax: Number(selectedService.price_max),
        estimatedMinutes: selectedService.estimated_minutes,
        isAiSuggested: false,
      });
    }
  };

  const getUrgencyBadgeColor = (urgency?: string) => {
    switch (urgency) {
      case "CRITICA":
        return "bg-rose-500/20 text-rose-400 border-rose-500/30";
      case "ALTA":
        return "bg-orange-500/20 text-orange-400 border-orange-500/30";
      case "MEDIA":
        return "bg-amber-500/20 text-amber-400 border-amber-500/30";
      default:
        return "bg-emerald-500/20 text-emerald-400 border-emerald-500/30";
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-10 shadow-xl shadow-black/40">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20 mb-2">
            <Wrench className="w-3.5 h-3.5" />
            Paso 2: Avería o Síntoma
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            ¿Qué necesita tu {vehicle.brand} {vehicle.model}?
          </h2>
        </div>

        {/* Tab switcher */}
        <div className="inline-flex p-1 bg-slate-800/80 rounded-2xl border border-slate-700">
          <button
            type="button"
            onClick={() => setActiveTab("catalog")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === "catalog"
                ? "bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Wrench className="w-3.5 h-3.5" />
            Catálogo Estándar
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("ai")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === "ai"
                ? "bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-md shadow-indigo-500/20"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            Diagnóstico con IA
          </button>
        </div>
      </div>

      {/* Tab A: Catálogo */}
      {activeTab === "catalog" && (
        <div className="space-y-6">
          {/* Search & Categories */}
          <div className="flex flex-col sm:flex-row gap-4 justify-between items-center">
            {/* Search */}
            <div className="relative w-full sm:w-72">
              <input
                type="text"
                placeholder="Buscar reparación..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-800/80 border border-slate-700 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            {/* Filter chips */}
            <div className="flex items-center gap-1.5 overflow-x-auto w-full pb-1 sm:pb-0 scrollbar-none">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all border ${
                    selectedCategory === cat
                      ? "bg-amber-500/20 text-amber-400 border-amber-500/40 font-bold"
                      : "bg-slate-800/60 text-slate-400 border-slate-800 hover:bg-slate-800 hover:text-slate-200"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Service Cards Grid */}
          {loadingServices ? (
            <div className="py-16 text-center text-slate-500 text-sm">
              Cargando catálogo de servicios...
            </div>
          ) : catalogError ? (
            <div className="py-12 px-6 text-center bg-rose-500/10 border border-rose-500/20 rounded-2xl space-y-3">
              <AlertTriangle className="w-7 h-7 text-rose-400 mx-auto" />
              <p className="text-sm text-rose-300">{catalogError}</p>
              <button
                type="button"
                onClick={loadCatalog}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold border border-slate-700 transition-colors"
              >
                Reintentar carga
              </button>
            </div>
          ) : filteredServices.length === 0 ? (
            <div className="py-16 text-center text-slate-500 text-sm">
              No se encontraron reparaciones con esos criterios. Prueba con el Asistente IA.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[420px] overflow-y-auto pr-1">
              {filteredServices.map((service) => {
                const isSelected = selectedService?.id === service.id && !aiResult;
                return (
                  <div
                    key={service.id}
                    onClick={() => handleSelectCatalogItem(service)}
                    className={`p-5 rounded-2xl border cursor-pointer transition-all ${
                      isSelected
                        ? "bg-amber-500/10 border-amber-500/80 ring-2 ring-amber-500/30 shadow-lg shadow-amber-500/10"
                        : "bg-slate-800/60 border-slate-800 hover:border-slate-700 hover:bg-slate-800"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-slate-700/60 text-slate-300 mb-2">
                          {service.category}
                        </span>
                        <h3 className="font-bold text-white text-base leading-snug">
                          {service.name}
                        </h3>
                      </div>
                      <div
                        className={`w-6 h-6 rounded-full flex items-center justify-center border shrink-0 transition-colors ${
                          isSelected
                            ? "bg-amber-500 border-amber-400 text-slate-950"
                            : "border-slate-700 text-transparent"
                        }`}
                      >
                        <CheckCircle2 className="w-4 h-4" />
                      </div>
                    </div>

                    <p className="text-xs text-slate-400 mt-2 line-clamp-2">
                      {service.description}
                    </p>

                    <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1.5 text-slate-400">
                        <Clock className="w-3.5 h-3.5 text-amber-400" />
                        <span>~{service.estimated_minutes} min</span>
                      </div>
                      <div className="text-right">
                        <span className="text-[11px] text-slate-400">Desde </span>
                        <span className="font-black text-amber-400 text-sm">
                          {formatCurrency(Number(service.price_min))}
                        </span>
                        <span className="text-slate-400 text-xs">
                          {" "}
                          - {formatCurrency(Number(service.price_max))}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab B: AI Symptom Interpreter */}
      {activeTab === "ai" && (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-violet-950/40 via-indigo-950/40 to-slate-900 border border-indigo-900/40 rounded-2xl p-5">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center shrink-0 shadow-lg shadow-indigo-600/30">
                <Bot className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-bold text-white text-sm">
                  Asistente Virtual del Taller
                </h3>
                <p className="text-xs text-slate-300 mt-1">
                  Describe en tus propias palabras qué notas en tu{" "}
                  <strong className="text-amber-400">
                    {vehicle.brand} {vehicle.model}
                  </strong>{" "}
                  (ruidos, olores, tirones, luces del cuadro, etc.). Nuestra IA analizará la causa y te dará una recomendación técnica y presupuesto estimado.
                </p>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
              Describe los síntomas de tu vehículo
            </label>
            <textarea
              rows={4}
              placeholder="Ejemplo: 'Noto un chirrido agudo al frenar suavemente y cuando voy a más de 90 km/h el volante vibra bastante. Además la luz del freno a veces parpadea'..."
              value={symptomInput}
              onChange={(e) => setSymptomInput(e.target.value)}
              className="w-full bg-slate-800/80 border border-slate-700 rounded-2xl p-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
            />
            {aiError && (
              <p className="text-xs text-rose-400 mt-2 flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5 inline" />
                {aiError}
              </p>
            )}
          </div>

          <button
            type="button"
            disabled={isAnalyzing}
            onClick={handleInterpretSymptom}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-violet-600 via-indigo-600 to-amber-500 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-indigo-600/20 hover:opacity-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isAnalyzing ? (
              <>
                <Sparkles className="w-4 h-4 animate-spin text-amber-300" />
                <span>Analizando síntomas mecánicos con IA...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>Interpretar Avería y Calcular Presupuesto</span>
              </>
            )}
          </button>

          {/* AI Result Card */}
          {aiResult && (
            <div className="bg-slate-800/90 border-2 border-indigo-500/50 rounded-2xl p-6 shadow-xl animate-in fade-in slide-in-from-bottom-2">
              <div className="flex items-start justify-between gap-3 mb-4">
                <div>
                  <span
                    className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border ${getUrgencyBadgeColor(
                      aiResult.urgency
                    )} mb-2`}
                  >
                    Urgencia {aiResult.urgency}
                  </span>
                  <h4 className="text-lg font-black text-white">
                    {aiResult.serviceName}
                  </h4>
                  <span className="text-xs text-slate-400">
                    Categoría: {aiResult.category}
                  </span>
                </div>

                <div className="text-right">
                  <span className="text-[11px] text-slate-400 block">
                    Presupuesto estimado
                  </span>
                  <span className="text-xl font-black text-amber-400">
                    {formatCurrency(aiResult.priceMin)} - {formatCurrency(aiResult.priceMax)}
                  </span>
                </div>
              </div>

              {/* Explanation */}
              <div className="bg-slate-900/80 rounded-xl p-3.5 border border-slate-700/60 mb-3 text-xs leading-relaxed text-slate-300">
                <p className="font-semibold text-amber-400 mb-1 flex items-center gap-1.5">
                  <Bot className="w-3.5 h-3.5" />
                  Diagnóstico del Jefe de Taller (IA):
                </p>
                <p>{aiResult.explanation}</p>
              </div>

              <p className="text-xs text-slate-400 flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5 text-orange-400" />
                <span>Punto de control inicial: {aiResult.suggestedCheck}</span>
              </p>
            </div>
          )}
        </div>
      )}

      {/* Navigation Footer */}
      <div className="mt-8 pt-6 border-t border-slate-800 flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="px-6 py-3.5 rounded-2xl bg-slate-800 text-slate-300 font-semibold text-xs tracking-wider hover:bg-slate-700 transition-all flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver al Vehículo</span>
        </button>

        <button
          type="button"
          disabled={!selectedService && !aiResult}
          onClick={handleProceed}
          className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-bold text-xs uppercase tracking-wider shadow-lg shadow-orange-500/25 hover:from-amber-400 hover:to-orange-400 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2 disabled:opacity-40 disabled:pointer-events-none"
        >
          <span>Ver Presupuesto Detallado</span>
          <ArrowRight className="w-4 h-4 stroke-[2.5]" />
        </button>
      </div>
    </div>
  );
}
