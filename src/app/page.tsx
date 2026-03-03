import { db } from "@/lib/db";
import { routes, priceSnapshots } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";
import { RouteCard } from "@/components/route-card";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default function Dashboard() {
  const allRoutes = db.select().from(routes).all();

  const routesWithPrices = allRoutes.map((route) => {
    const latest = db
      .select()
      .from(priceSnapshots)
      .where(eq(priceSnapshots.routeId, route.id))
      .orderBy(desc(priceSnapshots.capturedAt))
      .limit(1)
      .get();

    return {
      ...route,
      latestPrice: latest?.price ?? null,
      latestAirline: latest?.airline ?? null,
      latestCapturedAt: latest?.capturedAt ?? null,
    };
  });

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-sm text-zinc-500">
            Monitoreo de {allRoutes.length} rutas de vuelo
          </p>
        </div>
        <Link
          href="/strategy"
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
        >
          Ver estrategias
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {routesWithPrices.map((route) => (
          <RouteCard
            key={route.id}
            id={route.id}
            label={route.label}
            origin={route.origin}
            destination={route.destination}
            tripType={route.tripType}
            departureDateFrom={route.departureDateFrom}
            departureDateTo={route.departureDateTo}
            adults={route.adults}
            children={route.children}
            latestPrice={route.latestPrice}
            latestAirline={route.latestAirline}
            latestCapturedAt={route.latestCapturedAt}
          />
        ))}
      </div>
    </div>
  );
}
