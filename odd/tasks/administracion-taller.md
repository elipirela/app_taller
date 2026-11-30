# Administración del taller (rol dueño/gerente/encargado)
Rol administrador separado del mecánico para configurar el taller desde la app. Rama: feat/whatsapp-meta (o una nueva al implementar).

## Specs
- S1: «el rol del dueño, gerente, encargado debera de poder gestionar los servicios(agregar, eliminar, editar, titulos, contenido) y precios del catálogo, horarios de atención, usuarios del taller,usuarios de la app y mensajes de WhatsApp configurables, en ese orden de prioridades.»
- S2: Prioridad 1: servicios y precios del catálogo (agregar, eliminar, editar títulos y contenido).
- S3: Prioridad 2: horarios de atención.
- S4: Prioridad 3: usuarios del taller.
- S5: Prioridad 4: usuarios de la app.
- S6: Prioridad 5: mensajes de WhatsApp configurables.
- S7: Supuestos a confirmar: «usuarios del taller» = cuentas del personal (mecánico y administrador); «usuarios de la app» = clientes registrados por las reservas.

## Tasks
- T0 [S1] pending — Fundación de acceso: tabla de cuentas con rol (ADMIN, MECHANIC), contraseña con hash, sesión con rol, guard por rol en rutas; PIN actual queda como arranque del primer administrador. Risk: item 2.
- T1 [S2] pending — CRUD de servicios y precios (API solo ADMIN + pantalla). Baja lógica para no romper citas existentes. Risk: item 1 (borrado de datos).
- T2 [S3] pending — Horarios de atención configurables (reemplaza WORKSHOP_HOURS fijo; días cerrados, media jornada). Risk: item 3 (contrato de /api/slots).
- T3 [S4] pending — Gestión de usuarios del taller (alta, baja, cambio de rol y contraseña). Risk: item 2.
- T4 [S5] pending — Gestión de usuarios de la app (clientes): listar, editar, anonimizar/eliminar con cuidado de datos personales. Risk: item 1.
- T5 [S6] pending — Mensajes de WhatsApp configurables (plantillas con variables); depende de odd/tasks/whatsapp-meta.md T2/T3.

## Log
- L1: el rol del dueño, gerente, encargado debera de poder gestionar los servicios(agregar, eliminar, editar, titulos, contenido) y precios del catálogo, horarios de atención, usuarios del taller,usuarios de la app y mensajes de WhatsApp configurables, en ese orden de prioridades.
