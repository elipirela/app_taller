-- ============================================================
-- Seed Data: 10 Reparaciones Mecánicas Comunes y Precios
-- Tabla: service_catalog
-- ============================================================

INSERT INTO service_catalog (name, category, description, price_min, price_max, estimated_minutes, active)
VALUES
  (
    'Cambio de Aceite y Filtro',
    'Mantenimiento',
    'Sustitución de aceite sintético de alta gama (hasta 5L) y filtro de aceite nuevo. Revisión de niveles de cortesía.',
    65.00,
    110.00,
    45,
    true
  ),
  (
    'Pastillas de Freno Delanteras',
    'Frenos',
    'Sustitución de pastillas de freno en el eje delantero. Comprobación del estado de discos y purgado de circuito.',
    85.00,
    160.00,
    60,
    true
  ),
  (
    'Discos y Pastillas de Freno (Eje Delantero)',
    'Frenos',
    'Cambio completo de discos ventilados y pastillas delanteras, limpieza de pinzas y prueba de frenada.',
    190.00,
    320.00,
    90,
    true
  ),
  (
    'Cambio de Batería 12V',
    'Electricidad',
    'Instalación de batería de primera marca (60Ah - 75Ah), chequeo de alternador y reseteo de centralita BMS.',
    95.00,
    180.00,
    30,
    true
  ),
  (
    'Sustitución de Kit de Distribución + Bomba de Agua',
    'Motor',
    'Kit completo de correa o cadena de distribución, tensor, rodillos guía y bomba de agua con anticongelante orgánico.',
    380.00,
    650.00,
    240,
    true
  ),
  (
    'Cambio de Embrague',
    'Transmisión',
    'Sustitución de disco de embrague, prensa y cojinete de empuje. Revisión de volante bimasa.',
    420.00,
    850.00,
    300,
    true
  ),
  (
    'Carga de Aire Acondicionado y Detección de Fugas',
    'Climatización',
    'Vaciado, prueba de vacío para detectar microfugas, carga de gas R134a/R1234yf y aceite compresor.',
    60.00,
    120.00,
    45,
    true
  ),
  (
    'Amortiguadores Delanteros (Par)',
    'Suspensión',
    'Sustitución de pareja de amortiguadores delanteros con copelas y guardapolvos. Alineación de dirección incluida.',
    220.00,
    410.00,
    120,
    true
  ),
  (
    'Sustitución de Alternador',
    'Electricidad',
    'Cambio de alternador reconstruido o nuevo, revisión de correa de accesorios y comprobación de carga.',
    240.00,
    480.00,
    90,
    true
  ),
  (
    'Diagnóstico Electrónico OBD2 y Borrado de Fallos',
    'Diagnóstico',
    'Lectura completa de unidades de control (ECU, ABS, Airbag), análisis de parámetros en vivo e informe técnico.',
    35.00,
    60.00,
    30,
    true
  );
