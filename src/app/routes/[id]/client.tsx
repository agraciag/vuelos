"use client";

import { useState } from "react";
import { PriceChart } from "@/components/price-chart";
import { AddPriceForm } from "@/components/add-price-form";
import type { PriceSnapshot } from "@/lib/db/schema";

export function RouteDetailClient({
  routeId,
  initialSnapshots,
}: {
  routeId: string;
  initialSnapshots: PriceSnapshot[];
}) {
  const [snapshots, setSnapshots] = useState(initialSnapshots);

  async function refresh() {
    const res = await fetch(`/api/routes/${routeId}`);
    const data = await res.json();
    setSnapshots(data.snapshots);
  }

  function formatDuration(minutes: number | null) {
    if (!minutes) return "—";
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return `${h}h ${m}m`;
  }

  return (
    <div className="space-y-6">
      {/* Price chart */}
      <div className="rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
        <h3 className="mb-3 text-sm font-semibold">Historial de precios</h3>
        <PriceChart
          snapshots={snapshots.map((s) => ({
            price: s.price,
            source: s.source,
            capturedAt: s.capturedAt,
            airline: s.airline,
          }))}
        />
      </div>

      {/* Add price form */}
      <AddPriceForm routeId={routeId} onAdded={refresh} />

      {/* Snapshots table */}
      <div>
        <h3 className="mb-3 text-sm font-semibold">
          Snapshots ({snapshots.length})
        </h3>
        {snapshots.length === 0 ? (
          <p className="text-sm text-zinc-400">
            No hay snapshots aun. Agrega uno manualmente arriba.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-zinc-200 dark:border-zinc-800">
                  <th className="pb-2 pr-4 font-semibold">Fecha</th>
                  <th className="pb-2 pr-4 font-semibold">Fuente</th>
                  <th className="pb-2 pr-4 font-semibold">Aerolinea</th>
                  <th className="pb-2 pr-4 font-semibold text-right">
                    Precio
                  </th>
                  <th className="pb-2 pr-4 font-semibold text-right">
                    Escalas
                  </th>
                  <th className="pb-2 font-semibold text-right">Duracion</th>
                </tr>
              </thead>
              <tbody>
                {snapshots.map((s) => (
                  <tr
                    key={s.id}
                    className="border-b border-zinc-100 dark:border-zinc-800/50"
                  >
                    <td className="py-2 pr-4 text-xs text-zinc-500">
                      {new Date(s.capturedAt).toLocaleString("es-MX", {
                        dateStyle: "short",
                        timeStyle: "short",
                      })}
                    </td>
                    <td className="py-2 pr-4">
                      <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-xs dark:bg-zinc-800">
                        {s.source}
                      </span>
                    </td>
                    <td className="py-2 pr-4">{s.airline ?? "—"}</td>
                    <td className="py-2 pr-4 text-right font-medium text-green-600 dark:text-green-400">
                      ${s.price.toLocaleString("es-MX")}
                    </td>
                    <td className="py-2 pr-4 text-right">
                      {s.stops != null ? s.stops : "—"}
                    </td>
                    <td className="py-2 text-right">
                      {formatDuration(s.durationMinutes)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
