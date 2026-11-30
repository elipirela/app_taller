# Diagnóstico opcional y presupuesto del taller
Alcance: catálogo principal y solicitud de presupuesto sin cita para averías fuera del catálogo.
Conservar los cambios existentes y no aplicar cambios a producción.

## Specs
- S1: «la pantalla principal sea elegir uno de los servicios que ofrece el taller y si el cliente quiere otro servicio diferente de los ofrecidos por el taller vaya a la ventana de agregar la descripcion de la averia, esta queda grabada y asignada al vehiculo en cuestion»
- S2: «el taller puede elegir si el diagnostico lo va a ahcer una iA o quedar para revision de un mecanico que luego emitira un presupuesto provisional de la reparacion del vehiculo para enviarlo al cliente»
- S3: «Solicitar presupuesto sin cita» — «Guardar la solicitud y esperar el presupuesto del taller antes de coordinar una cita.»
- S4: «Ambos» — «El cliente puede consultarlo por código y recibirlo por WhatsApp.»
- S5: «habrán clientes que son personas mayores que no querrian tener que utilizar la ia, que eso quede como opcionable.»

## Tasks
- T1 [S1,S3,S5] blocked — Map existing flow and implement catalog-first request without mandatory AI or appointment — inline + independent verification; commit: pending.
- T2 [S2,S4] blocked — Implement workshop diagnosis choice, provisional estimate, tracking and WhatsApp delivery — inline + independent verification; commit: pending.
- T3 [S1–S5] pending — Verify accessible client flow, persistence, private workshop operations and delivery in isolated state — functional + independent verification; commit: pending.

## Log
- L1: quiero realizar un cambio en la app y es que la utilizacion de la IA para e diagnostico de la averia por parte del cliente sea opcional, es decir que la pantalla principal sea elegir uno de los servicios que ofrece el taller y si el cliente quiere otro servicio diferente de los ofrecidos por el taller vaya a la ventana de agregar la descripcion de la averia, esta queda grabada y asignada al vehiculo en cuestion, pero el taller puede elegir si el diagnostico lo va a ahcer una iA o quedar para revision de un mecanico que luego emitira un presupuesto provisional de la reparacion del vehiculo para enviarlo al cliente, esto es porque habrán clientes que son personas mayores que no querrian tener que utilizar la ia, que eso quede como opcionable.
- L2: Solicitar presupuesto sin cita
- L3: Ambos
- L4: Read-only explorer failed before inspection due to quota. Prior security changes and independent verification remain pending; preserve the worktree. No implementation started.
