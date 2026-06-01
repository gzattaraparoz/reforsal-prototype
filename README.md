# REFORSAL — Prototipo funcional

Prototipo conceptual del Sistema Integral de Gestión REFORSAL (Ente de Recuperación de Fondos para el Fortalecimiento del Sistema de Salud de Mendoza). Incluye los módulos internos (operador REFORSAL) y el portal externo (financiadores) en una misma aplicación, con datos mock en memoria.

## Stack

- Next.js 16 (App Router) + React 19
- TypeScript
- Tailwind CSS v4
- lucide-react para iconos
- Sin backend ni base de datos: todo en memoria con React Context

## Estructura

```
app/
├── page.tsx                   # Landing con selector de rol
├── operador/                  # Módulos internos REFORSAL
│   ├── page.tsx               # Dashboard general
│   ├── cuenta-corriente/      # Lista + detalle por financiador
│   ├── facturas/[id]/         # Detalle de factura con historial
│   ├── facturacion/           # Remitos HSI pendientes
│   └── conciliacion/          # Extractos bancarios con matching
└── portal/                    # Portal Financiadores
    ├── page.tsx               # Dashboard del financiador
    ├── facturas/              # Lista + detalle
    ├── comprobantes/          # Listado + carga
    ├── convenios/             # Convenios de descuento
    ├── planes-pago/           # Planes en cuotas
    └── notificaciones/        # Inbox

lib/
├── types.ts                   # Domain model
├── seed.ts                    # Datos mock
├── context.tsx                # Estado global con React Context
└── utils.ts                   # Helpers de formato

components/
└── ui.tsx                     # UI primitives (Button, Card, Table, etc.)
```

## Desarrollo local

```bash
npm install
npm run dev
```

Abrir http://localhost:3000.

## Deploy a Vercel

```bash
# Si no tenés el CLI instalado:
npm i -g vercel

# Desde el directorio del proyecto:
vercel
# Seguir prompts (login, scope, link). Para producción:
vercel --prod
```

Configuración mínima Vercel: framework Next.js detectado automáticamente, build `next build`, output `.next`. Sin variables de entorno requeridas.

## Datos mock

Todos los datos viven en `lib/seed.ts` y se inicializan al cargar la app. Las acciones (cargar comprobantes, emitir facturas, imputar pagos, solicitar planes) modifican el estado en memoria durante la sesión pero se reinician al recargar la página.

Obras sociales mockeadas:

- OSEP (Obra Social de Empleados Públicos de Mendoza)
- DAMSU (Dirección de Acción Médico Social Universitaria)
- OSDE Binario
- Swiss Medical
- OSPRERA

## Diferencias con el sistema final

Este prototipo simula la experiencia funcional del sistema pero no implementa:

- Autenticación real (login con token PKI, JWT, etc.)
- Integraciones reales con HSI, ARCA, SIDICO, Interbanking
- Persistencia de datos
- Firma digital y empaquetado ASiC
- X-Road como columna de interoperabilidad

El propósito del prototipo es validar la propuesta de UX y demostrar el alcance funcional del MVP, no reemplazar la fase de implementación real.

## Acerca de

Paroz Labs · Junio 2026
