import { z } from "zod";

// ==========================================
// Base Entities
// ==========================================
export interface ServiceCatalogItem {
  id: string;
  name: string;
  category: string;
  description: string | null;
  price_min: number;
  price_max: number;
  estimated_minutes: number;
  active: boolean;
}

export interface Client {
  id: string;
  name: string;
  phone: string;
  email?: string | null;
  created_at?: string;
}

export interface Vehicle {
  id: string;
  client_id: string;
  plate: string;
  brand: string;
  model: string;
  year: number;
  created_at?: string;
}

export type AppointmentStatus =
  | "AGENDADO"
  | "EN_TALLER"
  | "DIAGNOSTICO"
  | "EN_REPARACION"
  | "LISTO"
  | "ENTREGADO"
  | "CANCELADO";

export interface Appointment {
  id: string;
  client_id: string;
  vehicle_id: string;
  service_id: string;
  tracking_id: string;
  symptom_description?: string | null;
  estimated_price_min?: number | null;
  estimated_price_max?: number | null;
  appointment_date: string;
  appointment_time: string;
  status: AppointmentStatus;
  created_at?: string;
  // Joins
  client?: Client;
  vehicle?: Vehicle;
  service?: ServiceCatalogItem;
}

// ==========================================
// Wizard State & DTOs
// ==========================================
export interface VehicleData {
  brand: string;
  model: string;
  year: number;
  plate: string;
}

export interface SelectedServiceData {
  serviceId: string;
  serviceName: string;
  category: string;
  priceMin: number;
  priceMax: number;
  estimatedMinutes: number;
  isAiSuggested?: boolean;
  aiExplanation?: string;
}

export interface AppointmentBookingData {
  date: string;
  time: string;
  clientName: string;
  clientPhone: string;
  clientEmail?: string;
  symptomDescription?: string;
}

export interface CompleteBookingPayload {
  vehicle: VehicleData;
  service: SelectedServiceData;
  booking: AppointmentBookingData;
}

// ==========================================
// Zod Validations
// ==========================================
export const VehicleSchema = z.object({
  brand: z.string().min(2, "Introduce la marca del vehículo"),
  model: z.string().min(1, "Introduce el modelo"),
  year: z
    .number()
    .min(1950, "Año no válido")
    .max(2035, "Año no válido"),
  plate: z
    .string()
    .min(4, "Matrícula requerida")
    .regex(/^[A-Z0-9\s-]{4,10}$/i, "Formato de matrícula no válido"),
});

export const ContactSchema = z.object({
  name: z.string().min(3, "El nombre completo es requerido"),
  phone: z
    .string()
    .min(9, "Introduce un teléfono válido")
    .regex(/^[+0-9\s-]{9,15}$/, "Formato de teléfono no válido"),
  email: z.string().email("Email inválido").optional().or(z.literal("")),
  date: z.string().min(1, "Selecciona una fecha"),
  time: z.string().min(1, "Selecciona una hora"),
});
