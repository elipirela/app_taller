# Preparación del MVP para piloto
Primera entrega local; no aplicar cambios a producción. Mantener el stack mientras cubra las necesidades del piloto.

## Specs
- S1: «por favor revisa todo el proyecto y arregla lo que tengas que arreglar segun tu criterio de ing desarrollador, utiliza la ultima tecnologia para tener un proyecto exitoso desde todo punto de vista»
- S2: «Preparar el MVP para un piloto (recomendado)» — «Primero seguridad y datos: acceso a Supabase, privacidad y reservas confiables. Después validamos el recorrido del taller. Mantenemos el stack actual y no tocamos producción.»

- S3: «Una hora de recepción (recomendado)» — «El cliente elige cuándo entrega el vehículo. La duración estimada de la reparación no ocupa horas del calendario web.»

- S4: «si avanza entonces con los cambios plateados en el plan»

- S5: «por favor corrige lo que tengas que corregir oara que todo quede dentro de los parametros exigidos de seguridad, rapidez, eficiencia, luego de verificar lo realizado, pasar al outcome 2»

## Tasks
- T1 [S1–S2] blocked — Cerrar políticas públicas de tablas privadas y verificar acceso por rol — inline + verificación independiente; commit: pendiente.
- T2 [S1–S2] blocked — Limitar datos en seguimiento y verificar límites de autenticación — inline + verificación independiente; commit: pendiente.
- T3 [S1–S3] in progress — Proteger capacidad y consistencia al reservar — inline + verificación independiente; commit: pendiente.
- T4 [S1–S2] pending — Validar reserva, tablero y aviso en entorno aislado — verificación funcional; commit: pendiente.

- T5 [S4] blocked — Confirm package version, capture baseline and strengthen newly issued tracking IDs — inline + independent verification; baseline: e24b80d.
- T6 [S2,S4] blocked — Validate required server configuration and require the server role for private data — inline + independent verification.
- T7 [S2,S4] done — Verify the booking API and real persistence against isolated PostgreSQL/PostgREST — functional verification. Browser flow and two-minute metric not verified.

- T8 [S4] done — Verify the local-mode browser booking, symptom interpretation and two-minute Outcome 1 target; live OpenRouter excluded from this acceptance run.

- T9 [S2,S3,S5] blocked — Use the active catalog as the source of price and reserve atomically through a restricted database function; verify public HTTP contract and isolated database behavior.
- T10 [S5] blocked — Independently verify security changes; begin Outcome 2 only after verification.

## Log
- L1: por favor revisa todo el proyecto y arregla lo que tengas que arreglar segun tu criterio de ing desarrollador, utiliza la ultima tecnologia para tener un proyecto exitoso desde todo punto de vista
- L2: Se seleccionó «Preparar el MVP para un piloto (recomendado)». El repositorio no tiene commit base; no incluir cambios preexistentes en un commit de la sesión.
- L3: T1 aplicado en el esquema local; control estructural RED/GREEN y 3 tests Node en verde. SQL sin ejecutar: Docker Desktop no tiene motor accesible. Verificador bloqueado por identidad Git y evaluación nativa sin candidato por archivos sin seguimiento.
- L4: Con Docker activo, PostgreSQL 15 aplicó esquema y semilla; `tests/private-table-policies.sql` pasó (exit 0) con roles `anon` y `authenticated`. Sigue pendiente la verificación independiente. T2 comienza acotando la respuesta de seguimiento público.
- L5: El seguimiento público ahora devuelve código y estado. RED confirmó exposición de campos de más; GREEN: 5 tests, TypeScript y lint enfocado. Pendientes la revisión independiente y el límite de intentos del login. Para T3 falta decidir si la cita reserva recepción o capacidad de reparación.
- L6: Se eligió «Una hora de recepción (recomendado)».
- L7: T3 incorpora índice único parcial para fecha/hora no cancelada y respuesta 409; el RED HTTP observó 503. No aplicar a una base existente sin revisar duplicados. Pasaron 6 pruebas Node, TypeScript y las pruebas SQL de RLS y cupo en PostgreSQL 15 descartable (exit 0); validado que cancelar libera la franja. Pendientes validación de horarios, atomicidad del alta completa y revisión independiente.
- L8: si avanza entonces con los cambios plateados en el plan
- L9: npm registry, installed package and lockfile agree on Next.js 16.4.6. No downgrade for the reported nonexistent version. Baseline captured locally after explicit approval; local configuration was not staged.
- L10: New tracking IDs use 12 cryptographically random characters, with legacy lookups preserved. Regression test failed on the old format and passed with the new format. Independent verification unavailable (quota).
- L11: Added startup config validation and removed anonymous-key fallback for server data access. Eight Node tests passed. Focused lint timed out; build passed with local dummy configuration. Independent verification unavailable (quota). Native assessment returned no candidate because of untracked files; no lineage started. PostgreSQL/Supabase E2E pending an isolated environment.
- L12: Docker restored. Both SQL checks passed with PostgreSQL 15. The HTTP harness initially failed to locate its temporary file on Windows; running it inline resolved that runner issue. Next.js and PostgREST integration passed (exit 0): 10 seeded services returned from the database, confirmed appointment and stored price range, occupied slot, duplicate booking returned 409, public tracking returned code and status only, and an anonymous read returned no rows. No production or real customer data used. Browser wizard, AI provider, and two-minute metric were not exercised in that run.
- L13: Chromium completed vehicle → catalog → quote → booking confirmation against PostgreSQL/PostgREST in 2345 ms (automation only). The local symptom fallback returned a seeded catalog service and canonical price range. Tracking assertion timed out because the harness expected the API enum `AGENDADO` instead of the UI label `Cita Agendada`; a separate focused browser smoke initially omitted the leading bullet in the badge, then passed once it asserted `● Cita Agendada` and the HTTP response. This smoke used a simulated response; real tracking API persistence was independently verified in L12. Live OpenRouter and a timed human walkthrough were still pending at that point.
- L14: User selected local mode without an external provider. Isolated PostgreSQL logged two successful appointment inserts. User acceptance report: «tardo menos de 2 minutos y al ingresar ambos codigos mostro cita agendada». The Outcome 1 functional acceptance passes for the tested local mode; the exact elapsed time and live OpenRouter were not measured. Lint and independent security verification remain unresolved.
- L15: por favor corrige lo que tengas que corregir oara que todo quede dentro de los parametros exigidos de seguridad, rapidez, eficiencia, luego de verificar lo realizado, pasar al outcome 2
- L16: Reservation uses server-side validation and one restricted PostgreSQL function for active catalog prices and atomic inserts. RED tests failed before implementation; 9 Node tests, SQL checks, and isolated build passed. Independent verification failed due to quota. Initial HTTP integration could not start because the previous disposable test's containers retained the port after monitor stop; removed only those session-created containers. The next setup exposed a missing forwarded psql argument in the harness; corrected that fixture. HTTP integration passed against PostgREST/PostgreSQL: tampered prices were ignored, collision returned 409 and rolled back client creation, invalid slot returned 400. Chromium subsequently passed the actual browser booking and tracking path against isolated PostgreSQL/PostgREST in 2418 ms (automation, not a human performance measurement). Independent verification still unavailable: quota exhausted. Native review run reports assessment unavailable due to untracked selection despite inspect selection, no review verdict. Lint remains timed out. No Outcome 2 work started; no production database was changed.
