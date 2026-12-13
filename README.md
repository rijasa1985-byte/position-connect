# Position Connect

Sistema web de gestión para empresas de autotransporte: clientes, cotizaciones, despacho y control de viajes, recursos (operadores, flotilla, remolques), gastos y combustible por viaje, y un dashboard con KPIs.

Está pensado como multiempresa desde el inicio: cada empresa ve solo sus datos y puede usar su propio nombre y color.

## Módulos del MVP

| Módulo | Ruta | Roles |
| --- | --- | --- |
| Dashboard ejecutivo | `/` | Administrador, Despacho, Finanzas |
| Clientes | `/clientes` | Administrador, Despacho, Finanzas |
| Cotizaciones (y conversión a viaje) | `/cotizaciones` | Administrador, Despacho, Finanzas |
| Despacho de viajes | `/viajes/nuevo` | Administrador, Despacho |
| Control de viajes, estados, historial y gastos | `/viajes` | Todos (el Operador solo ve sus viajes) |
| Operadores, Flotilla, Remolques | `/operadores`, `/flotilla`, `/remolques` | Administrador, Despacho |
| Gastos y combustible | `/gastos` | Todos |
| Usuarios y Configuración | `/usuarios`, `/configuracion` | Administrador |

## Tecnología

Next.js 16 (App Router, Server Actions), Tailwind CSS 4, Drizzle ORM y PostgreSQL. El inicio de sesión es propio (contraseñas con bcrypt y sesión firmada en una cookie).

## Cómo correrlo en tu computadora

Necesitas Node.js 22 o más nuevo y una base de datos PostgreSQL (local o en Supabase).

```bash
npm install
cp .env.example .env.local    # y llena DATABASE_URL y SESSION_SECRET
npm run db:migrate            # crea las tablas
npm run db:seed               # (opcional) carga la empresa de prueba
npm run dev                   # abre http://localhost:3000
```

Usuarios de prueba (contraseña `demo1234`): `admin@demo.mx`, `despacho@demo.mx`, `finanzas@demo.mx`, `operador@demo.mx`.

## Publicarlo

1. Crea un proyecto en [Supabase](https://supabase.com) y copia la cadena de conexión (modo *Transaction pooler*) en `DATABASE_URL`.
2. Ejecuta `npm run db:migrate` apuntando a esa base.
3. Importa este repositorio en [Vercel](https://vercel.com) y agrega `DATABASE_URL` y `SESSION_SECRET` como variables de entorno.

## Siguientes fases

- Fase 3: facturación CFDI 4.0 con Carta Porte 3.1, cuentas por cobrar y por pagar, reportes Excel/PDF.
- Fase 4: GPS, evidencias desde el celular, mantenimiento, documentos y vencimientos, BI, portal de clientes.
- Antes de vender a otras empresas: reglas de seguridad por fila (RLS) en PostgreSQL, alta de empresas y cobro de suscripciones.
