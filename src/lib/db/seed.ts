import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import * as schema from "./schema";
import path from "path";

const DB_PATH = path.join(process.cwd(), "vuelos.db");
const sqlite = new Database(DB_PATH);
sqlite.pragma("journal_mode = WAL");
sqlite.pragma("foreign_keys = ON");
const db = drizzle(sqlite, { schema });

async function seed() {
  console.log("Seeding database...");

  // Clear existing data (order matters for FK)
  db.delete(schema.strategyLegs).run();
  db.delete(schema.strategies).run();
  db.delete(schema.alerts).run();
  db.delete(schema.priceSnapshots).run();
  db.delete(schema.routes).run();

  // Insert 5 routes
  const routeData: schema.NewRoute[] = [
    {
      id: "R1",
      label: "Tu primer viaje a Madrid",
      origin: "MEX",
      destination: "MAD",
      tripType: "one_way",
      departureDateFrom: "2026-03-15",
      departureDateTo: "2026-03-31",
      adults: 1,
      children: 0,
      infants: 0,
    },
    {
      id: "R2",
      label: "Regreso por los niños",
      origin: "MAD",
      destination: "MEX",
      tripType: "one_way",
      departureDateFrom: "2026-08-01",
      departureDateTo: "2026-08-15",
      adults: 1,
      children: 0,
      infants: 0,
    },
    {
      id: "R3",
      label: "Tu + niños a España",
      origin: "MEX",
      destination: "MAD",
      tripType: "one_way",
      departureDateFrom: "2026-08-15",
      departureDateTo: "2026-08-31",
      adults: 1,
      children: 2,
      infants: 0,
    },
    {
      id: "R4",
      label: "Tu esposa a Madrid",
      origin: "MEX",
      destination: "MAD",
      tripType: "one_way",
      departureDateFrom: "2026-11-01",
      departureDateTo: "2026-12-15",
      adults: 1,
      children: 0,
      infants: 0,
    },
    {
      id: "R5",
      label: "Alternativa: redondo MEX-MAD-MEX",
      origin: "MEX",
      destination: "MAD",
      tripType: "round_trip",
      departureDateFrom: "2026-03-15",
      departureDateTo: "2026-03-31",
      returnDateFrom: "2026-08-01",
      returnDateTo: "2026-08-15",
      adults: 1,
      children: 0,
      infants: 0,
    },
  ];

  for (const route of routeData) {
    db.insert(schema.routes).values(route).run();
  }
  console.log(`  Inserted ${routeData.length} routes`);

  // Insert 3 strategies
  const strategyData = [
    {
      id: "A",
      name: "Todo one-way",
      description: "R1 + R2 + R3 + R4 — comprar todos los vuelos por separado",
    },
    {
      id: "B",
      name: "Redondo + one-ways",
      description:
        "R5 + R3 + R4 — redondo para ti, one-way para niños y esposa",
    },
    {
      id: "C",
      name: "Redondo + grupo agosto",
      description:
        "R5 + R3(incluyéndote) + R4 — redondo para ti, grupo en agosto, esposa aparte",
    },
  ];

  for (const strategy of strategyData) {
    db.insert(schema.strategies).values(strategy).run();
  }
  console.log(`  Inserted ${strategyData.length} strategies`);

  // Strategy legs
  const legData = [
    // Strategy A: R1 + R2 + R3 + R4
    { strategyId: "A", routeId: "R1", label: "Ida a Madrid (mar)" },
    { strategyId: "A", routeId: "R2", label: "Vuelta por niños (ago)" },
    { strategyId: "A", routeId: "R3", label: "Con niños a Madrid (ago)" },
    { strategyId: "A", routeId: "R4", label: "Esposa a Madrid (nov-dic)" },
    // Strategy B: R5 + R3 + R4
    { strategyId: "B", routeId: "R5", label: "Redondo MEX↔MAD (mar-ago)" },
    { strategyId: "B", routeId: "R3", label: "Con niños a Madrid (ago)" },
    { strategyId: "B", routeId: "R4", label: "Esposa a Madrid (nov-dic)" },
    // Strategy C: R5 + R3 + R4
    { strategyId: "C", routeId: "R5", label: "Redondo MEX↔MAD (mar-ago)" },
    {
      strategyId: "C",
      routeId: "R3",
      label: "Con niños a Madrid (ago, tú incluido)",
    },
    { strategyId: "C", routeId: "R4", label: "Esposa a Madrid (nov-dic)" },
  ];

  for (const leg of legData) {
    db.insert(schema.strategyLegs).values(leg).run();
  }
  console.log(`  Inserted ${legData.length} strategy legs`);

  // Note: price_snapshots are populated via scraping (node scripts/scrape-all.mjs)
  // or manual entry through the UI. Seed only creates routes and strategies.

  console.log("Seed complete! Run 'node scripts/scrape-all.mjs' to fetch real prices.");
  sqlite.close();
}

seed().catch(console.error);
