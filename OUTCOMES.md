# OUTCOMES.md - Sistema Integral de Gestión para Talleres Mecánicos

## Visión del Producto
Eliminar la fricción en la comunicación entre talleres mecánicos y conductores mediante presupuestos transparentes, reservas automatizadas y actualizaciones en tiempo real por web y WhatsApp.

---

## Outcome 1: Captación y Presupuesto Instantáneo (Web)
* **Objetivo de Negocio:** Permitir que un cliente obtenga una estimación realista y agende su cita sin llamadas telefónicas.
* **Métrica de Éxito:** El usuario completa el flujo (vehículo -> avería -> presupuesto -> cita) en menos de 2 minutos.
* **Criterios de Aceptación:**
  - El cliente ingresa marca, modelo, año y selecciona una avería o describe el síntoma.
  - El sistema calcula un rango de precio (mínimo - máximo) consultando la tabla `service_catalog` en Supabase.
  - El sistema bloquea una franja horaria disponible y guarda la cita en la tabla `appointments`.
  - Se genera un código único de seguimiento (Tracking ID) para el cliente.

## Outcome 2: Operación del Taller y Notificación Automática ("Coche Listo")
* **Objetivo de Negocio:** Reducir el tiempo administrativo del taller y avisar al cliente al instante cuando su vehículo está terminado.
* **Métrica de Éxito:** El cambio de estado toma 1 clic y la notificación de WhatsApp se dispara en menos de 15 segundos.
* **Criterios de Aceptación:**
  - Panel Kanban o lista operativa protegida por login donde el mecánico ve los vehículos del día.
  - Estados soportados: `AGENDADO`, `EN_TALLER`, `DIAGNOSTICO`, `EN_REPARACION`, `LISTO`, `ENTREGADO`.
  - Al cambiar el estado a `LISTO`, un webhook interno dispara la API de WhatsApp enviando el resumen del servicio, el importe final y la dirección del taller.

## Outcome 3: Asistente de Citas y Consultas por WhatsApp
* **Objetivo de Negocio:** Atender clientes que prefieren escribir directamente por WhatsApp en lugar de entrar a una web.
* **Métrica de Éxito:** El bot responde en menos de 5 segundos, consulta disponibilidad real y agenda sin intervención humana.
* **Criterios de Aceptación:**
  - Endpoint `/api/webhooks/whatsapp` operativo y validado.
  - El agente conversacional interpreta la intención (consultar precio, agendar cita o preguntar estado del vehículo por matrícula).
  - Sincronización bidireccional con las mismas tablas `appointments` y `vehicles` de la web.

## Outcome 4: Transparencia y Aprobación de Extras
* **Objetivo de Negocio:** Aumentar la confianza del cliente y agilizar la aprobación de averías ocultas encontradas durante la revisión.
* **Criterios de Aceptación:**
  - El mecánico puede adjuntar una foto y un coste adicional a una orden abierta.
  - El cliente recibe un enlace por WhatsApp para aprobar o rechazar el presupuesto adicional con un clic.
