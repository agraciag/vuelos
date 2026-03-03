import { db } from "@/lib/db";
import { routes, priceSnapshots } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default function RoutesPage() {
  const allRoutes = db.select().from(routes).all();

  const routesWithPrices = allRoutes.map((route) => {
    const latest = db
      .select()
      .from(priceSnapshots)
      .where(eq(priceSnapshots.routeId, route.id))
      .orderBy(desc(priceSnapshots.capturedAt))
      .limit(1)
      .get();

    const count = db
      .select()
      .from(priceSnapshots)
      .where(eq(priceSnapshots.routeId, route.id))
      .all().length;

    return {
      ...route,
      latestPrice: latest?.price ?? null,
      latestAirline: latest?.airline ?? null,
      snapshotCount: count,
    };
  });

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Rutas</h1>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-zinc-200 dark:border-zinc-800">
              <th className="pb-2 pr-4 font-semibold">ID</th>
              <th className="pb-2 pr-4 font-semibold">Ruta</th>
              <th className="pb-2 pr-4 font-semibold">Tipo</th>
              <th className="pb-2 pr-4 font-semibold">Pax</th>
              <th className="pb-2 pr-4 font-semibold">Fechas</th>
              <th className="pb-2 pr-4 font-semibold text-right">Precio</th>
              <th className="pb-2 font-semibold text-right">Snapshots</th>
            </tr>
          </thead>
          <tbody>
            {routesWithPrices.map((r) => (
              <tr
                key={r.id}
                className="border-b border-zinc-100 dark:border-zinc-800/50"
              >
                <td className="py-2 pr-4">
                  <Link
                    href={`/routes/${r.id}`}
                    className="font-medium text-blue-600 hover:underline dark:text-blue-400"
                  >
                    {r.id}
                  </Link>
                </td>
                <td className="py-2 pr-4">
                  {r.origin} → {r.destination}
                  <span className="ml-2 text-zinc-400">{r.label}</span>
                </td>
                <td className="py-2 pr-4">
                  {r.tripType === "round_trip" ? "Redondo" : "Ida"}
                </td>
                <td className="py-2 pr-4">
                  {r.adults}A{r.children > 0 ? ` ${r.children}N` : ""}
                </td>
                <td className="py-2 pr-4 text-xs text-zinc-500">
                  {r.departureDateFrom} — {r.departureDateTo}
                </td>
                <td className="py-2 pr-4 text-right font-medium">
                  {r.latestPrice != null ? (
                    <span className="text-green-600 dark:text-green-400">
                      ${r.latestPrice.toLocaleString("es-MX")}
                    </span>
                  ) : (
                    <span className="text-zinc-400">—</span>
                  )}
                </td>
                <td className="py-2 text-right text-zinc-500">
                  {r.snapshotCount}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
