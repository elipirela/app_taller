This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

Configurá `NEXT_PUBLIC_SUPABASE_URL` con la URL HTTP(S) del proyecto y `SUPABASE_SERVICE_ROLE_KEY` solo del lado servidor, además de las variables de acceso del taller indicadas abajo. El arranque valida la configuración y muestra los nombres de las variables inválidas, nunca sus valores. La clave pública anónima no reemplaza la del servidor. Para comprobar persistencia usá un proyecto Supabase aislado con `schema.sql` y `seed.sql` aplicados.

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Acceso del taller

Configurá del lado servidor `MECHANIC_PIN` (exactamente cuatro dígitos, elegidos al azar) y `MECHANIC_SESSION_SECRET` (un secreto independiente; generá al menos 32 bytes aleatorios y codificalos como texto). No publiques esos valores ni les pongas el prefijo `NEXT_PUBLIC_`. Usá los mismos valores en todas las instancias del mismo entorno.

Si falta la configuración, el inicio de sesión responde `503`. Las sesiones anteriores a este cambio dejan de funcionar: el personal debe volver a iniciar sesión. Las nuevas sesiones vencen a los siete días; rotar el PIN o el secreto invalida las sesiones activas.

## Seguimiento de citas

Las reservas nuevas usan un código `TL-AA-XXXXXXXXXXXX`. Los códigos anteriores siguen funcionando; la consulta pública solo muestra el código y el estado.

## Reservas de recepción

La cita reserva una hora de recepción, no un bloque de reparación. El esquema admite una sola cita no cancelada por fecha y hora. Si el horario se ocupó entre la consulta y la reserva, `POST /api/appointments` responde `409` sin confirmar una cita. Una cancelación libera ese horario. El servidor obtiene el precio del servicio activo desde el catálogo y registra cliente, vehículo y cita en una sola transacción. Cada nueva reserva crea un registro de cliente y vehículo; no se reutilizan por teléfono ni matrícula sin verificar la titularidad. La función `book_reception` del esquema debe estar instalada en la base antes de desplegar la versión de la aplicación que la usa. No aplicar el esquema a producción sin una migración revisada y respaldo.

Antes de aplicar el índice a una base existente, revisá si hay citas no canceladas con la misma fecha y hora: PostgreSQL rechazará la creación del índice si encuentra duplicados. No se eliminan ni corrigen citas automáticamente.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
