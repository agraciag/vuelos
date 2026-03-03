import Link from "next/link";

interface RouteCardProps {
  id: string;
  label: string;
  origin: string;
  destination: string;
  tripType: string;
  departureDateFrom: string;
  departureDateTo: string;
  adults: number;
  children: number;
  latestPrice: number | null;
  latestAirline: string | null;
  latestCapturedAt: string | null;
}

export function RouteCard({
  id,
  label,
  origin,
  destination,
  tripType,
  departureDateFrom,
  departureDateTo,
  adults,
  children,
  latestPrice,
  latestAirline,
  latestCapturedAt,
}: RouteCardProps) {
  const pax = [
    adults > 0 && `${adults} adulto${adults > 1 ? "s" : ""}`,
    children > 0 && `${children} nino${children > 1 ? "s" : ""}`,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <Link
      href={`/routes/${id}`}
      className="block rounded-lg border border-zinc-200 p-4 transition-shadow hover:shadow-md dark:border-zinc-800"
    >
      <div className="mb-2 flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
          {id}
        </span>
        <span className="rounded bg-zinc-100 px-2 py-0.5 text-xs dark:bg-zinc-800">
          {tripType === "round_trip" ? "Redondo" : "Ida"}
        </span>
      </div>

      <h3 className="mb-1 text-base font-semibold">{label}</h3>

      <p className="text-sm text-zinc-500">
        {origin} → {destination} &middot; {pax}
      </p>
      <p className="text-xs text-zinc-400">
        {departureDateFrom} — {departureDateTo}
      </p>

      <div className="mt-3 border-t border-zinc-100 pt-3 dark:border-zinc-800">
        {latestPrice != null ? (
          <>
            <p className="text-xl font-bold text-green-600 dark:text-green-400">
              ${latestPrice.toLocaleString("es-MX")} MXN
            </p>
            <p className="text-xs text-zinc-400">
              {latestAirline ?? "—"} &middot;{" "}
              {latestCapturedAt
                ? new Date(latestCapturedAt).toLocaleDateString("es-MX")
                : ""}
            </p>
          </>
        ) : (
          <p className="text-sm text-zinc-400">Sin precio registrado</p>
        )}
      </div>
    </Link>
  );
}
