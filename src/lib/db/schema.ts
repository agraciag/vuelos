import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";

export const routes = sqliteTable("routes", {
  id: text("id").primaryKey(),
  label: text("label").notNull(),
  origin: text("origin").notNull(),
  destination: text("destination").notNull(),
  tripType: text("trip_type", { enum: ["one_way", "round_trip"] })
    .notNull()
    .default("one_way"),
  departureDateFrom: text("departure_date_from").notNull(),
  departureDateTo: text("departure_date_to").notNull(),
  returnDateFrom: text("return_date_from"),
  returnDateTo: text("return_date_to"),
  adults: integer("adults").notNull().default(1),
  children: integer("children").notNull().default(0),
  infants: integer("infants").notNull().default(0),
  createdAt: text("created_at")
    .notNull()
    .$defaultFn(() => new Date().toISOString()),
});

export const priceSnapshots = sqliteTable("price_snapshots", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  routeId: text("route_id")
    .notNull()
    .references(() => routes.id),
  source: text("source", {
    enum: ["manual", "amadeus", "google_flights"],
  }).notNull(),
  price: real("price").notNull(),
  currency: text("currency").notNull().default("MXN"),
  airline: text("airline"),
  stops: integer("stops"),
  durationMinutes: integer("duration_minutes"),
  departureDate: text("departure_date"),
  returnDate: text("return_date"),
  bookingUrl: text("booking_url"),
  rawData: text("raw_data"),
  capturedAt: text("captured_at")
    .notNull()
    .$defaultFn(() => new Date().toISOString()),
});

export const strategies = sqliteTable("strategies", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
});

export const strategyLegs = sqliteTable("strategy_legs", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  strategyId: text("strategy_id")
    .notNull()
    .references(() => strategies.id),
  routeId: text("route_id")
    .notNull()
    .references(() => routes.id),
  label: text("label"),
});

export const alerts = sqliteTable("alerts", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  routeId: text("route_id")
    .notNull()
    .references(() => routes.id),
  type: text("type", { enum: ["drop", "rise", "threshold"] })
    .notNull()
    .default("drop"),
  thresholdPercent: real("threshold_percent"),
  thresholdPrice: real("threshold_price"),
  enabled: integer("enabled", { mode: "boolean" }).notNull().default(true),
  lastTriggeredAt: text("last_triggered_at"),
  createdAt: text("created_at")
    .notNull()
    .$defaultFn(() => new Date().toISOString()),
});

export type Route = typeof routes.$inferSelect;
export type NewRoute = typeof routes.$inferInsert;
export type PriceSnapshot = typeof priceSnapshots.$inferSelect;
export type NewPriceSnapshot = typeof priceSnapshots.$inferInsert;
export type Strategy = typeof strategies.$inferSelect;
export type StrategyLeg = typeof strategyLegs.$inferSelect;
export type Alert = typeof alerts.$inferSelect;
