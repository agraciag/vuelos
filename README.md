# Vuelos MEX→MAD

App de monitoreo de precios de vuelos Mexico-Madrid para planificar una mudanza familiar (2026). Rastrea 5 rutas, compara 3 estrategias de compra y muestra el historial de precios.

## Rutas monitoreadas

| ID | Ruta | Tipo | Pasajeros | Fechas |
|----|------|------|-----------|--------|
| R1 | MEX→MAD | ida | 1 adulto | Mar 2026 |
| R2 | MAD→MEX | ida | 1 adulto | Ago 2026 |
| R3 | MEX→MAD | ida | 1 adulto + 2 niños | Ago 2026 |
| R4 | MEX→MAD | ida | 1 adulto | Nov-Dic 2026 |
| R5 | MEX→MAD | redondo | 1 adulto | Mar→Ago 2026 |

## Estrategias de compra

- **A** (todo one-way): R1 + R2 + R3 + R4
- **B** (redondo + one-ways): R5 + R3 + R4
- **C** (redondo + grupo agosto): R5 + R3 + R4

## Stack

- **Next.js 16** con App Router
- **SQLite** + **Drizzle ORM** (WAL mode)
- **Recharts** para graficas de precios
- **Playwright** para scraping de Google Flights
- **Tailwind CSS 4**
- Auth con JWT (jose)

## Setup

```bash
# Instalar dependencias
npm install

# Configurar variables de entorno
cp .env.example .env.local
# Editar .env.local con tus credenciales

# Crear la base de datos y datos iniciales
npx drizzle-kit push
npm run db:seed

# Scrape de precios reales (opcional)
npx playwright install chromium
node scripts/scrape-all.mjs

# Desarrollo
npm run dev

# Produccion
npm run build
npm start
```

## Variables de entorno

Ver `.env.example`. Las unicas requeridas son:

- `AUTH_USER` — usuario para login
- `AUTH_PASSWORD` — contrasena para login
- `AUTH_SECRET` — secret para JWT (`openssl rand -hex 32`)

## Endpoints API

| Endpoint | Metodo | Descripcion |
|----------|--------|-------------|
| `/api/routes` | GET | Listar rutas con precio mas reciente |
| `/api/routes/[id]` | GET | Detalle de ruta + historial |
| `/api/prices` | POST | Agregar precio manualmente |
| `/api/strategies` | GET | Comparacion de estrategias |
| `/api/scrape` | GET | Scrape Google Flights (todas las rutas) |
| `/api/scrape?route=R1` | GET | Scrape una ruta especifica |
| `/api/cron/fetch-prices` | GET | Fetch via Amadeus API (requiere keys) |

## Estructura

```
src/
  app/
    page.tsx                    # Dashboard
    routes/[id]/page.tsx        # Detalle de ruta + grafica
    strategy/page.tsx           # Comparador de estrategias
    login/page.tsx              # Login
    api/                        # API routes
  lib/
    db/schema.ts                # Schema Drizzle (5 tablas)
    db/index.ts                 # Conexion SQLite
    db/seed.ts                  # Datos iniciales
    strategies/calculator.ts    # Motor de comparacion
    scraper/google-flights.ts   # Scraper Playwright
    scraper/selectors.ts        # Selectores CSS (facil de actualizar)
    amadeus/                    # Cliente Amadeus (skeleton)
    auth.ts                     # Autenticacion JWT
  components/                   # Componentes UI
  middleware.ts                 # Auth middleware
scripts/
  scrape-all.mjs                # Scrape standalone
```
