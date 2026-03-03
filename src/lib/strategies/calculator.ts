import { db } from "@/lib/db";
import { strategies, strategyLegs, priceSnapshots } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";

export interface LegPrice {
  routeId: string;
  label: string;
  latestPrice: number | null;
  currency: string;
  airline: string | null;
  capturedAt: string | null;
}

export interface StrategyResult {
  id: string;
  name: string;
  description: string | null;
  legs: LegPrice[];
  total: number | null;
  allPriced: boolean;
}

export function calculateStrategies(): StrategyResult[] {
  const allStrategies = db.select().from(strategies).all();
  const allLegs = db.select().from(strategyLegs).all();

  const results: StrategyResult[] = [];

  for (const strategy of allStrategies) {
    const legs = allLegs.filter((l) => l.strategyId === strategy.id);
    const legPrices: LegPrice[] = [];

    for (const leg of legs) {
      const latest = db
        .select()
        .from(priceSnapshots)
        .where(eq(priceSnapshots.routeId, leg.routeId))
        .orderBy(desc(priceSnapshots.capturedAt))
        .limit(1)
        .get();

      legPrices.push({
        routeId: leg.routeId,
        label: leg.label ?? leg.routeId,
        latestPrice: latest?.price ?? null,
        currency: latest?.currency ?? "MXN",
        airline: latest?.airline ?? null,
        capturedAt: latest?.capturedAt ?? null,
      });
    }

    const allPriced = legPrices.every((l) => l.latestPrice !== null);
    const total = allPriced
      ? legPrices.reduce((sum, l) => sum + (l.latestPrice ?? 0), 0)
      : null;

    results.push({
      id: strategy.id,
      name: strategy.name,
      description: strategy.description,
      legs: legPrices,
      total,
      allPriced,
    });
  }

  // Sort by total (cheapest first), nulls last
  results.sort((a, b) => {
    if (a.total === null && b.total === null) return 0;
    if (a.total === null) return 1;
    if (b.total === null) return -1;
    return a.total - b.total;
  });

  return results;
}
