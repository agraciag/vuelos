import { db } from "@/lib/db";
import { routes, priceSnapshots } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";
import { notFound } from "next/navigation";
import Link from "next/link";
import { RouteDetailClient } from "./client";

export const dynamic = "force-dynamic";

export default async function RouteDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const route = db.select().from(routes).where(eq(routes.id, id)).get();

  if (!route) notFound();

  const snapshots = db
    .select()
    .from(priceSnapshots)
    .where(eq(priceSnapshots.routeId, id))
    .orderBy(desc(priceSnapshots.capturedAt))
    .all();

  const pax = [
    route.adults > 0 && `${route.adults} adulto${route.adults > 1 ? "s" : ""}`,
    route.children > 0 &&
      `${route.children} nino${route.children > 1 ? "s" : ""}`,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <div>
      <Link
        href="/routes"
        className="mb-4 inline-block text-sm text-zinc-500 hover:text-zinc-700"
      >
        ← Volver a rutas
      </Link>

      <div className="mb-6">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold">
            {route.origin} → {route.destination}
          </h1>
          <span className="rounded bg-zinc-100 px-2 py-0.5 text-xs dark:bg-zinc-800">
            {route.id}
          </span>
          <span className="rounded bg-zinc-100 px-2 py-0.5 text-xs dark:bg-zinc-800">
            {route.tripType === "round_trip" ? "Redondo" : "Ida"}
          </span>
        </div>
        <p className="mt-1 text-sm text-zinc-500">{route.label}</p>
        <p className="text-sm text-zinc-400">
          {pax} &middot; {route.departureDateFrom} — {route.departureDateTo}
          {route.returnDateFrom &&
            ` (vuelta: ${route.returnDateFrom} — ${route.returnDateTo})`}
        </p>
      </div>

      <RouteDetailClient routeId={id} initialSnapshots={snapshots} />
    </div>
  );
}
