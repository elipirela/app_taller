# WhatsApp con Meta Cloud API y cierre de seguridad
Mensajes del taller al cliente con la API oficial de Meta, probados con el número de prueba de Meta y sin cambios de código al pasar a producción (solo variables de entorno).

## Specs
- S1: «quiero utilizar la api oficial de Meta, solo que me gustaria para realizar las pruebas de mensajes poder utilizar un numero cualquiera de prueba y no utilizar un numero para probar y luego tner que desechar.»
- S2: «si inicia registrando la tarea y arrancando por el bloque 1, la corrección de seguridad»
- S3: «mensajes de whatsapp del taller al cliente» — confirmación al reservar, «Coche Listo», recordatorio y cambio de estado.
- S4: Pasar de número de prueba a real solo cambia WHATSAPP_PHONE_NUMBER_ID, WHATSAPP_ACCESS_TOKEN, WHATSAPP_APP_SECRET, WHATSAPP_VERIFY_TOKEN; modo WHATSAPP_MODE=dry-run para tests y desarrollo.

## Tasks
- T1 [S2] done (webhook cerrado, store solo demo; .env.example bloqueado por política, pendiente de decisión) — Bloque 1: cerrar /api/webhooks/whatsapp abierto (sin autenticación) y quitar el appointmentsStore en memoria del flujo de producción — inline/worker + tests RED/GREEN. Risk: item 2.
- T2 [S1,S4] pending — Bloque 2: cliente Meta Cloud API (plantillas, dry-run, reintentos, registro).
- T3 [S3] pending — Bloque 3: mensajes salientes (confirmación de cita, Coche Listo, recordatorio, cambio de estado).
- T4 [S1] pending — Bloque 4: webhook de entrada con verificación de firma y estados de entrega.

## Log
- L1: quiero utilizar la api oficial de Meta, solo que me gustaria para realizar las pruebas de mensajes poder utilizar un numero cualquiera de prueba y no utilizar un numero para probar y luego tner que desechar.
- L2: si inicia registrando la tarea y arrancando por el bloque 1, la corrección de seguridad
