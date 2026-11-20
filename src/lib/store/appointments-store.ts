// Global in-memory appointment store fallback for dev resilience
export interface StoredAppointment {
  id: string;
  tracking_id: string;
  appointment_date: string;
  appointment_time: string;
  status: string;
  estimated_price_min: number;
  estimated_price_max: number;
  symptom_description?: string;
  service: {
    name: string;
    category: string;
  };
  vehicle: {
    brand: string;
    model: string;
    year: number;
    plate: string;
  };
  client: {
    name: string;
    phone: string;
  };
}

// Preserve across hot reloads in Next.js
const globalForStore = globalThis as unknown as {
  inMemoryAppointments?: Map<string, StoredAppointment>;
};

export const appointmentsStore =
  globalForStore.inMemoryAppointments || new Map<string, StoredAppointment>();

if (process.env.NODE_ENV !== "production") {
  globalForStore.inMemoryAppointments = appointmentsStore;
}
