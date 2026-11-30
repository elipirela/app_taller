# 🚀 Informe de Avances y Características — Fase 1 (Outcome 1)
**Sistema Integral de Gestión para Talleres Mecánicos**  
*Metodología:* Outcome-Driven Development (ODD)  
*Estado:* **Fase 1 Completada (Lista para verificación y despliegue)**

---

## 1. Resumen Ejecutivo del Outcome 1

* **Objetivo de Negocio:** Permitir que cualquier conductor obtenga una estimación económica realista de su reparación y agende su cita en taller de forma 100% digital, sin llamadas telefónicas ni esperas.
* **Métrica de Éxito:** Flujo completable en **menos de 2 minutos** (Vehículo → Avería/IA → Presupuesto → Cita → Confirmación).
* **Resultado:** Aplicación web moderna construida con Next.js 16 (App Router), Tailwind CSS, Supabase, Vercel para pruebas, y otro vps profesional para producción, AI SDK conectada a OpenRouter.

---

## 2. Stack Tecnológico

| Capa | Tecnología Seleccionada | Justificación Técnica |
|---|---|---|
| **Framework Web** | **Next.js 16 (App Router)** + TypeScript | Renderizado híbrido (SSR/Client), Server Actions y soporte moderno de Turbopack. |
| **Diseño & UI** | **Tailwind CSS + Lucide Icons + Confetti** | Interfaz oscura profesional con diseño visual responsivo y feedback interactivo. |
| **Base de Datos & Auth** | **Supabase (PostgreSQL 15)** | Base de datos relacional con Row Level Security (RLS) e índices de alto rendimiento. |
| **Inteligencia Artificial** | **Vercel AI SDK + OpenRouter (`openai/gpt-4o-mini`)** | Mapeo determinista y análisis semántico de síntomas en lenguaje natural con JSON estructurado. |
| **Validación de Datos** | **Zod v4** | Validación estricta compartida entre cliente y servidor (`VehicleSchema`, `ContactSchema`, `BookingRequestSchema`) para prevenir datos corruptos. |

---

## 3. Arquitectura del Sistema (Clean Architecture)

```mermaid
flowchart TD
    subgraph Presentación["🖥️ Capa de Presentación (src/components / src/app)"]
        UI_Home["page.tsx — Landing & Hero de Confianza"]
        UI_Wizard["WizardContainer — Orquestador de 5 Pasos"]
        UI_Steps["VehicleStep ➔ ServiceStep ➔ QuoteStep ➔ AppointmentStep ➔ SuccessStep"]
        UI_Tracking["TrackingLookup — Consulta en vivo por Tracking ID"]
    end

    subgraph Aplicación["⚙️ Capa de Aplicación / APIs (src/app/api)"]
        API_Services["GET /api/services — Catálogo de reparaciones"]
        API_AI["POST /api/interpret-symptom — Análisis IA de síntomas"]
        API_Slots["GET /api/slots — Disponibilidad horaria real"]
        API_Appt["POST /api/appointments — Bloqueo de cita"]
        API_Track["GET /api/tracking/:id — Estado en vivo"]
    end

    subgraph Dominio["🧠 Capa de Dominio (src/lib/types)"]
        D_Types["Clients, Vehicles, ServiceCatalog, Appointments, WorkOrders"]
        D_Zod["VehicleSchema, ContactSchema"]
        D_Utils["generateTrackingId, formatCurrency"]
    end

    subgraph Infraestructura["🔌 Capa de Infraestructura (src/lib/supabase & ai)"]
        INF_Supabase["Supabase Server & Browser Clients"]
        INF_AI["interpretSymptomWithAI (OpenRouter)"]
    end

    UI_Wizard --> UI_Steps
    UI_Steps --> API_Services & API_AI & API_Slots & API_Appt
    UI_Tracking --> API_Track
    API_Services & API_Slots & API_Appt & API_Track --> INF_Supabase
    API_AI --> INF_AI
    API_Services & API_Appt --> D_Types & D_Zod & D_Utils
```

---

## 4. Características Implementadas al Detalle

### 🏎️ Paso 1: Identificación del Vehículo
* **Selector rápido de marcas:** Botones directos para las marcas más habituales (*SEAT, Volkswagen, Renault, Peugeot, Toyota, Ford, BMW, Audi, Mercedes-Benz, Hyundai, Kia, etc.*).
* **Campos con validación Zod:**
  * Marca y modelo textual.
  * Año de fabricación con restricción lógica.
  * Matrícula europea validada con formato visual distintivo (bandera UE y letra E).

### 🔧 Paso 2: Selección de Avería o Diagnóstico IA (Doble Modo)
* **Modo A (Catálogo Estándar):**
  * Buscador en vivo de reparaciones.
  * Filtro por categorías (*Mantenimiento, Frenos, Motor, Electricidad, Climatización, Transmisión, Suspensión, Diagnóstico*).
  * Tarjetas informativas con tiempo estimado y rango de precio inicial.
* **Modo B (Asistente Inteligente con IA):**
  * El usuario describe con sus propias palabras qué nota en el coche (*"chirrido al frenar y pedal esponjoso"*, *"humo blanco al arrancar"*, *"luz de avería motor parpadea"*).
  * Conexión con **OpenRouter (`openai/gpt-4o-mini`)** que clasifica la avería, evalúa el nivel de urgencia (*BAJA, MEDIA, ALTA, CRÍTICA*), da una explicación técnica y mapea automáticamente el síntoma al servicio correcto del taller.
  * **Fallback resiliente:** Si la conexión a la IA falla, un motor heurístico local asigna la reparación más probable para evitar que el usuario se quede bloqueado.

### 💰 Paso 3: Presupuesto Transparente y Garantías
* Presentación del **Rango Oficial Estimado** (ej. `85 € — 160 €`) y el promedio habitual.
* Desglose explícito de lo que incluye: Mano de obra certificada, piezas OEM originales, gestión ecológica de residuos y revisión de seguridad de 25 puntos.
* Compromiso del taller: **12 meses de garantía** y compromiso estricto de **cero costes ocultos** (cualquier extra detectado debe ser aprobado previamente por el cliente).

### 📅 Paso 4: Reserva de Cita y Bloqueo de Franja
* **Selector de días hábiles:** Botones de acceso rápido para los próximos 8 días laborables (excluye domingos).
* **Franjas horarias dinámicas:** Franjas de recepción de 1 hora: 08:30, 09:30, 10:30, 11:30, 12:30, 15:00, 16:00, 17:00 y 18:00 h entre semana (y media jornada los sábados de 08:30 a 11:30 h), con validación estricta de formato ISO y bloqueo de fechas pasadas.
* **Disponibilidad real y bloqueo atómico:** Consulta las citas existentes en Supabase para deshabilitar horas ya reservadas y protege la escritura mediante el RPC transaccional `book_reception` y el índice único `appointments_active_slot_unique` (`409 Conflict` ante duplicados).
* **Datos de contacto:** Nombre completo, teléfono móvil (preparado para notificaciones de WhatsApp en el Outcome 2 y 3) y email opcional.

### 🏆 Paso 5: Confirmación y Tracking ID
* Animación de celebración con **confeti interactivo**.
* Generación de **Tracking ID único** con formato oficial `TL-YY-XXXXXXXXXXXX` (ej. `TL-26-ABCDEFGH2345`).
* Botón de copiado con feedback visual.
* Botón **"Guardar en WhatsApp"** que genera un mensaje preconfigurado con todos los detalles de la cita.
* Resumen visual completo con datos del vehículo, fecha, hora y dirección del taller.

### 🔍 Módulo Adicional: Consulta de Estado en Vivo (Tracking Lookup)
* Ubicado en la página de inicio.
* Permite a cualquier cliente que ya tenga cita introducir su Tracking ID y consultar el estado actual de su coche (`AGENDADO`, `EN_TALLER`, `DIAGNOSTICO`, `EN_REPARACION`, `LISTO`, `ENTREGADO`).

---

## 5. Esquema de Base de Datos (PostgreSQL en Supabase)

El esquema preparado en `schema.sql` da soporte completo al Outcome 1 y deja sentadas las bases para los Outcomes 2, 3 y 4:

* `clients`: Identificación, teléfono móvil y email.
* `vehicles`: Marca, modelo, año y matrícula única.
* `service_catalog`: Catálogo de servicios con precios mínimo y máximo.
* `appointments`: Citas vinculadas con fecha, hora, estado y `tracking_id`.
* `work_orders`: Órdenes operativas vinculadas a citas con estados, fotos y notas técnicas.

### 10 Reparaciones Semilla (`seed.sql`):
1. **Cambio de Aceite y Filtro** (Mantenimiento) — 65 € a 110 € (~45 min)
2. **Pastillas de Freno Delanteras** (Frenos) — 85 € a 160 € (~60 min)
3. **Discos y Pastillas de Freno Delanteros** (Frenos) — 190 € a 320 € (~90 min)
4. **Cambio de Batería 12V** (Electricidad) — 95 € a 180 € (~30 min)
5. **Kit de Distribución + Bomba de Agua** (Motor) — 380 € a 650 € (~240 min)
6. **Cambio de Embrague** (Transmisión) — 420 € a 850 € (~300 min)
7. **Carga de Aire Acondicionado y Fugas** (Climatización) — 60 € a 120 € (~45 min)
8. **Amortiguadores Delanteros (Par)** (Suspensión) — 220 € a 410 € (~120 min)
9. **Sustitución de Alternador** (Electricidad) — 240 € a 480 € (~90 min)
10. **Diagnóstico Electrónico OBD2 y Borrado de Fallos** (Diagnóstico) — 35 € a 60 € (~30 min)

---

## 6. Endpoints de la API Creados

| Método | Endpoint | Descripción |
|---|---|---|
| `GET` | `/api/services` | Lista todos los servicios activos del catálogo. |
| `POST` | `/api/interpret-symptom` | Procesa el síntoma con IA y devuelve el diagnóstico y servicio sugerido. |
| `GET` | `/api/slots?date=YYYY-MM-DD` | Calcula las franjas horarias libres excluyendo las ya reservadas. |
| `POST` | `/api/appointments` | Inserta cliente, vehículo y cita, y genera el Tracking ID. |
| `GET` | `/api/tracking/[id]` | Devuelve solo el código y el estado de la cita. No expone datos personales ni detalles del vehículo o de la reparación. |

---

## 7. Verificación del Outcome 1 — Matriz de Cumplimiento

| Criterio de Aceptación (OUTCOMES.md) | Estado | Cómo se cumple |
|---|---|---|
| El cliente ingresa marca, modelo, año y avería o síntoma | ✅ **Cumplido** | Formulario Paso 1 y Paso 2 (con catálogo, estado de error/reintento e IA). |
| El sistema calcula rango de precio (mínimo - máximo) | ✅ **Cumplido** | Paso 3 muestra precios de `service_catalog` (10 servicios activos verificados en Supabase). |
| El sistema bloquea franja horaria disponible y guarda cita | ✅ **Cumplido** | Paso 4 consulta `/api/slots` y guarda atómicamente vía `book_reception` (`409` en duplicados). |
| Se genera un código único de seguimiento (Tracking ID) | ✅ **Cumplido** | Formato `TL-26-XXXXXXXXXXXX` único, copiable y consultable en vivo. |
| Métrica: Flujo en menos de 2 minutos | ✅ **Cumplido** | Flujo directo de 5 pasos sin recargas de página; verificado con `npm test` (29 tests Node, incluidos franjas, reserva, tracking y estado del mecánico) y la prueba E2E local. |

---

## 8. Pasos para Probar la Aplicación

1. **Ejecutar el esquema en Supabase**:
   - Copiar `schema.sql` y pegarlo en el **SQL Editor** de Supabase → **Run**.
   - Copiar `seed.sql` y pegarlo en el **SQL Editor** de Supabase → **Run**.
2. **Iniciar servidor en terminal**:
   ```bash
   npm run dev
   ```
3. **Navegar a**: [http://localhost:3000](http://localhost:3000)
4. **Completar una cita y verificar** la aparición del registro en la tabla `appointments` de Supabase.

---

> [!IMPORTANT]
> **Próximo Paso — Outcome 2:**  
> Panel de Operación del Taller (Kanban para mecánicos) con cambio de estado (`AGENDADO` → `EN_TALLER` → `DIAGNOSTICO` → `EN_REPARACION` → `LISTO` → `ENTREGADO`) y disparo automático de notificación por WhatsApp al marcar "Coche Listo".
