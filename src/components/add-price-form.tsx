"use client";

import { useState } from "react";

interface AddPriceFormProps {
  routeId: string;
  onAdded: () => void;
}

export function AddPriceForm({ routeId, onAdded }: AddPriceFormProps) {
  const [price, setPrice] = useState("");
  const [airline, setAirline] = useState("");
  const [stops, setStops] = useState("0");
  const [durationMinutes, setDurationMinutes] = useState("");
  const [departureDate, setDepartureDate] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!price) return;
    setSubmitting(true);

    await fetch("/api/prices", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        routeId,
        price: parseFloat(price),
        airline: airline || null,
        stops: stops ? parseInt(stops) : null,
        durationMinutes: durationMinutes ? parseInt(durationMinutes) : null,
        departureDate: departureDate || null,
        source: "manual",
      }),
    });

    setPrice("");
    setAirline("");
    setStops("0");
    setDurationMinutes("");
    setDepartureDate("");
    setSubmitting(false);
    onAdded();
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
      <h4 className="mb-3 text-sm font-semibold">Agregar precio manualmente</h4>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div>
          <label className="mb-1 block text-xs text-zinc-500">Precio (MXN) *</label>
          <input
            type="number"
            step="0.01"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="w-full rounded border border-zinc-300 px-2 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-900"
            required
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-zinc-500">Aerolinea</label>
          <input
            type="text"
            value={airline}
            onChange={(e) => setAirline(e.target.value)}
            placeholder="Iberia, Air Europa..."
            className="w-full rounded border border-zinc-300 px-2 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-900"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-zinc-500">Escalas</label>
          <input
            type="number"
            min="0"
            value={stops}
            onChange={(e) => setStops(e.target.value)}
            className="w-full rounded border border-zinc-300 px-2 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-900"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-zinc-500">Duracion (min)</label>
          <input
            type="number"
            value={durationMinutes}
            onChange={(e) => setDurationMinutes(e.target.value)}
            placeholder="690"
            className="w-full rounded border border-zinc-300 px-2 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-900"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-zinc-500">Fecha salida</label>
          <input
            type="date"
            value={departureDate}
            onChange={(e) => setDepartureDate(e.target.value)}
            className="w-full rounded border border-zinc-300 px-2 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-900"
          />
        </div>
        <div className="flex items-end">
          <button
            type="submit"
            disabled={submitting}
            className="rounded bg-blue-600 px-4 py-1.5 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
          >
            {submitting ? "Guardando..." : "Guardar"}
          </button>
        </div>
      </div>
    </form>
  );
}
