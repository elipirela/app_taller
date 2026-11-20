-- ============================================================
-- Schema: Sistema Integral de Gestión para Talleres Mecánicos
-- Base de datos: Supabase (PostgreSQL)
-- Soporta: Outcomes 1, 2, 3 y 4
-- ============================================================

-- Habilitar extensión para generar UUIDs
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- Tabla: clients
-- Almacena la información de contacto de cada cliente.
-- ============================================================
CREATE TABLE IF NOT EXISTS clients (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name       TEXT        NOT NULL,
  phone      TEXT        NOT NULL,
  email      TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_clients_phone ON clients (phone);

-- ============================================================
-- Tabla: vehicles
-- Cada vehículo pertenece a un cliente.
-- ============================================================
CREATE TABLE IF NOT EXISTS vehicles (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  client_id  UUID        NOT NULL REFERENCES clients (id) ON DELETE CASCADE,
  plate      TEXT        NOT NULL,
  brand      TEXT        NOT NULL,
  model      TEXT        NOT NULL,
  year       INT         NOT NULL CHECK (year >= 1900 AND year <= 2100),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_vehicles_plate ON vehicles (plate);
CREATE INDEX IF NOT EXISTS idx_vehicles_client ON vehicles (client_id);

-- ============================================================
-- Tabla: service_catalog
-- Catálogo de reparaciones con rango de precios.
-- ============================================================
CREATE TABLE IF NOT EXISTS service_catalog (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name              TEXT        NOT NULL,
  category          TEXT        NOT NULL,
  description       TEXT,
  price_min         NUMERIC(10,2) NOT NULL CHECK (price_min >= 0),
  price_max         NUMERIC(10,2) NOT NULL CHECK (price_max >= price_min),
  estimated_minutes INT         NOT NULL DEFAULT 60 CHECK (estimated_minutes > 0),
  active            BOOLEAN     NOT NULL DEFAULT true,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_service_catalog_active ON service_catalog (active);
CREATE INDEX IF NOT EXISTS idx_service_catalog_category ON service_catalog (category);

-- ============================================================
-- Tabla: appointments
-- Citas agendadas por los clientes (Outcome 1 y 3).
-- ============================================================
CREATE TABLE IF NOT EXISTS appointments (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  client_id           UUID        NOT NULL REFERENCES clients (id) ON DELETE CASCADE,
  vehicle_id          UUID        NOT NULL REFERENCES vehicles (id) ON DELETE CASCADE,
  service_id          UUID        NOT NULL REFERENCES service_catalog (id) ON DELETE RESTRICT,
  tracking_id         TEXT        NOT NULL UNIQUE,
  symptom_description TEXT,
  estimated_price_min NUMERIC(10,2),
  estimated_price_max NUMERIC(10,2),
  appointment_date    DATE        NOT NULL,
  appointment_time    TIME        NOT NULL,
  status              TEXT        NOT NULL DEFAULT 'AGENDADO'
                        CHECK (status IN (
                          'AGENDADO',
                          'EN_TALLER',
                          'DIAGNOSTICO',
                          'EN_REPARACION',
                          'LISTO',
                          'ENTREGADO',
                          'CANCELADO'
                        )),
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_appointments_tracking ON appointments (tracking_id);
CREATE INDEX IF NOT EXISTS idx_appointments_client   ON appointments (client_id);
CREATE INDEX IF NOT EXISTS idx_appointments_date     ON appointments (appointment_date);
CREATE INDEX IF NOT EXISTS idx_appointments_status   ON appointments (status);

-- Reception capacity: one non-cancelled appointment per date and time.
CREATE UNIQUE INDEX IF NOT EXISTS appointments_active_slot_unique
  ON appointments (appointment_date, appointment_time)
  WHERE status <> 'CANCELADO';

-- ============================================================
-- Tabla: work_orders
-- Órdenes de trabajo vinculadas a citas (Outcome 2 y 4).
-- ============================================================
CREATE TABLE IF NOT EXISTS work_orders (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  appointment_id  UUID        NOT NULL REFERENCES appointments (id) ON DELETE CASCADE,
  status          TEXT        NOT NULL DEFAULT 'PENDIENTE'
                    CHECK (status IN (
                      'PENDIENTE',
                      'EN_PROGRESO',
                      'ESPERANDO_APROBACION',
                      'APROBADO',
                      'COMPLETADO'
                    )),
  final_price     NUMERIC(10,2),
  mechanic_notes  TEXT,
  photo_url       TEXT,
  started_at      TIMESTAMPTZ,
  completed_at    TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_work_orders_appointment ON work_orders (appointment_id);

-- ============================================================
-- Políticas RLS (Row Level Security)
-- ============================================================
ALTER TABLE service_catalog ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients          ENABLE ROW LEVEL SECURITY;
ALTER TABLE vehicles         ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments     ENABLE ROW LEVEL SECURITY;
ALTER TABLE work_orders      ENABLE ROW LEVEL SECURITY;

-- Catálogo: lectura pública
DROP POLICY IF EXISTS "Lectura pública del catálogo" ON service_catalog;
CREATE POLICY "Lectura pública del catálogo"
  ON service_catalog FOR SELECT
  USING (true);

-- Private tables: no browser-facing RLS policies. The application accesses
-- them through server routes using the Supabase service role. Drop the known
-- development policies when this schema is used on an existing test database.
DROP POLICY IF EXISTS "Inserción pública de clientes" ON clients;
DROP POLICY IF EXISTS "Lectura pública de clientes" ON clients;
DROP POLICY IF EXISTS "Inserción pública de vehículos" ON vehicles;
DROP POLICY IF EXISTS "Lectura pública de vehículos" ON vehicles;
DROP POLICY IF EXISTS "Inserción pública de citas" ON appointments;
DROP POLICY IF EXISTS "Lectura pública de citas" ON appointments;
DROP POLICY IF EXISTS "Actualización pública de citas" ON appointments;
DROP POLICY IF EXISTS "Acceso completo órdenes" ON work_orders;
