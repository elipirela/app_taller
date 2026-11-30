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
// Zod Validations (Shared Client & Server)
// ==========================================
export const VehicleSchema = z.object({
  brand: z
    .string()
    .trim()
    .min(2, "Introduce la marca del vehículo")
    .max(100, "Máximo 100 caracteres"),
  model: z
    .string()
    .trim()
    .min(1, "Introduce el modelo")
    .max(100, "Máximo 100 caracteres"),
  year: z
    .number()
    .int("Año no válido")
    .min(1900, "Año no válido")
    .max(2100, "Año no válido"),
  plate: z
    .string()
    .trim()
    .toUpperCase()
    .transform((value) => value.replace(/\s+/g, ""))
    .pipe(
      z
        .string()
        .min(4, "Matrícula requerida")
        .regex(/^[A-Z0-9-]{4,16}$/, "Formato de matrícula no válido")
    ),
});

export const ClientNameSchema = z
  .string()
  .trim()
  .min(3, "El nombre completo es requerido")
  .max(120, "Máximo 120 caracteres");

export const ClientPhoneSchema = z
  .string()
  .trim()
  .regex(/^\+?[\d ()-]{9,30}$/, "Formato de teléfono no válido");

export const ClientEmailSchema = z
  .union([z.literal(""), z.email("Email inválido").max(254)])
  .optional();

export const AppointmentDateSchema = z.iso.date("Selecciona una fecha válida");

export const AppointmentTimeSchema = z
  .string()
  .regex(/^\d{2}:\d{2}$/, "Selecciona una hora válida");

export const ContactSchema = z.object({
  name: ClientNameSchema,
  phone: ClientPhoneSchema,
  email: ClientEmailSchema,
  date: AppointmentDateSchema,
  time: AppointmentTimeSchema,
});

export const BookingRequestSchema = z.object({
  vehicle: VehicleSchema,
  service: z.object({
    serviceId: z.uuid("Servicio no válido"),
  }),
  booking: z.object({
    clientName: ClientNameSchema,
    clientPhone: ClientPhoneSchema,
    clientEmail: ClientEmailSchema,
    symptomDescription: z.string().trim().max(2000).optional(),
    date: AppointmentDateSchema,
    time: AppointmentTimeSchema,
  }),
});
