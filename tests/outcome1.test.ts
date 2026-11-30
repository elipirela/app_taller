import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  VehicleSchema,
  ContactSchema,
  BookingRequestSchema,
} from "../src/lib/types/index";
import { generateTrackingId } from "../src/lib/tracking-id";
import { formatCurrency } from "../src/lib/utils";

describe("Outcome 1 — Esquemas Zod compartidos", () => {
  it("normaliza y valida un vehículo correcto", () => {
    const res = VehicleSchema.safeParse({
      brand: "  SEAT ",
      model: " Leon ",
      year: 2021,
      plate: "1234 abc",
    });

    assert.equal(res.success, true);
    if (res.success) {
      assert.equal(res.data.brand, "SEAT");
      assert.equal(res.data.model, "Leon");
      assert.equal(res.data.plate, "1234ABC");
    }
  });

  it("rechaza vehículos con año fuera de rango o matrícula corta", () => {
    const badYear = VehicleSchema.safeParse({
      brand: "SEAT",
      model: "Ibiza",
      year: 1850,
      plate: "1234ABC",
    });
    assert.equal(badYear.success, false);

    const badPlate = VehicleSchema.safeParse({
      brand: "SEAT",
      model: "Ibiza",
      year: 2020,
      plate: "12A",
    });
    assert.equal(badPlate.success, false);
  });

  it("valida datos de contacto aceptando email vacío u opcional", () => {
    const withoutEmail = ContactSchema.safeParse({
      name: "Carlos Pérez",
      phone: "+34 600 123 456",
      email: "",
      date: "2026-12-01",
      time: "09:30",
    });
    assert.equal(withoutEmail.success, true);

    const invalidEmail = ContactSchema.safeParse({
      name: "Carlos Pérez",
      phone: "600123456",
      email: "correo-no-valido",
      date: "2026-12-01",
      time: "09:30",
    });
    assert.equal(invalidEmail.success, false);
  });

  it("valida el payload completo de BookingRequestSchema", () => {
    const valid = BookingRequestSchema.safeParse({
      vehicle: {
        brand: "Toyota",
        model: "Corolla",
        year: 2022,
        plate: "5678 DEF",
      },
      service: {
        serviceId: "5272be98-f828-4bca-9260-a51cfa1e45cc",
      },
      booking: {
        clientName: "Ana López",
        clientPhone: "612345678",
        clientEmail: "ana@example.com",
        symptomDescription: "Ruido al frenar",
        date: "2026-12-02",
        time: "10:30",
      },
    });
    assert.equal(valid.success, true);

    const invalidService = BookingRequestSchema.safeParse({
      vehicle: {
        brand: "Toyota",
        model: "Corolla",
        year: 2022,
        plate: "5678DEF",
      },
      service: {
        serviceId: "no-es-uuid",
      },
      booking: {
        clientName: "Ana López",
        clientPhone: "612345678",
        date: "2026-12-02",
        time: "10:30",
      },
    });
    assert.equal(invalidService.success, false);
  });
});

describe("Outcome 1 — Tracking ID y utilidades", () => {
  it("genera códigos TL-YY-XXXXXXXXXXXX únicos con caracteres válidos", () => {
    const ids = new Set<string>();
    const pattern = /^TL-\d{2}-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{12}$/;

    for (let i = 0; i < 50; i++) {
      const id = generateTrackingId();
      assert.match(id, pattern);
      ids.add(id);
    }
    assert.equal(ids.size, 50);
  });

  it("formatea importes en EUR", () => {
    const formatted = formatCurrency(120);
    assert.ok(formatted.includes("120"));
    assert.ok(formatted.includes("€"));
  });
});
