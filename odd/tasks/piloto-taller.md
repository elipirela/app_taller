# Preparación del MVP para piloto
Primera entrega local; no aplicar cambios a producción. Mantener el stack mientras cubra las necesidades del piloto.

## Specs
- S1: «por favor revisa todo el proyecto y arregla lo que tengas que arreglar segun tu criterio de ing desarrollador, utiliza la ultima tecnologia para tener un proyecto exitoso desde todo punto de vista»
- S2: «Preparar el MVP para un piloto (recomendado)» — «Primero seguridad y datos: acceso a Supabase, privacidad y reservas confiables. Después validamos el recorrido del taller. Mantenemos el stack actual y no tocamos producción.»

- S3: «Una hora de recepción (recomendado)» — «El cliente elige cuándo entrega el vehículo. La duración estimada de la reparación no ocupa horas del calendario web.»

## Tasks
- T1 [S1–S2] blocked — Cerrar políticas públicas de tablas privadas y verificar acceso por rol — inline + verificación independiente; commit: pendiente.
- T2 [S1–S2] blocked — Limitar datos en seguimiento y verificar límites de autenticación — inline + verificación independiente; commit: pendiente.
- T3 [S1–S3] in progress — Proteger capacidad y consistencia al reservar — inline + verificación independiente; commit: pendiente.
- T4 [S1–S2] pending — Validar reserva, tablero y aviso en entorno aislado — verificación funcional; commit: pendiente.

## Log
- L1: por favor revisa todo el proyecto y arregla lo que tengas que arreglar segun tu criterio de ing desarrollador, utiliza la ultima tecnologia para tener un proyecto exitoso desde todo punto de vista
- L2: Se seleccionó «Preparar el MVP para un piloto (recomendado)». El repositorio no tiene commit base; no incluir cambios preexistentes en un commit de la sesión.
- L3: T1 aplicado en el esquema local; control estructural RED/GREEN y 3 tests Node en verde. SQL sin ejecutar: Docker Desktop no tiene motor accesible. Verificador bloqueado por identidad Git y evaluación nativa sin candidato por archivos sin seguimiento.
- L4: Con Docker activo, PostgreSQL 15 aplicó esquema y semilla; `tests/private-table-policies.sql` pasó (exit 0) con roles `anon` y `authenticated`. Sigue pendiente la verificación independiente. T2 comienza acotando la respuesta de seguimiento público.
- L5: El seguimiento público ahora devuelve código y estado. RED confirmó exposición de campos de más; GREEN: 5 tests, TypeScript y lint enfocado. Pendientes la revisión independiente y el límite de intentos del login. Para T3 falta decidir si la cita reserva recepción o capacidad de reparación.
- L6: Se eligió «Una hora de recepción (recomendado)».
- L7: T3 incorpora índice único parcial para fecha/hora no cancelada y respuesta 409; el RED HTTP observó 503. No aplicar a una base existente sin revisar duplicados. Pasaron 6 pruebas Node, TypeScript y las pruebas SQL de RLS y cupo en PostgreSQL 15 descartable (exit 0); validado que cancelar libera la franja. Pendientes validación de horarios, atomicidad del alta completa y revisión independiente.
