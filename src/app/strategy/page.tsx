import { calculateStrategies } from "@/lib/strategies/calculator";

export const dynamic = "force-dynamic";

export default function StrategyPage() {
  const strategies = calculateStrategies();
  const cheapest = strategies[0];

  return (
    <div>
      <h1 className="mb-2 text-2xl font-bold">Comparador de estrategias</h1>
      <p className="mb-6 text-sm text-zinc-500">
        Compara diferentes combinaciones de vuelos para minimizar el costo total
      </p>

      <div className="grid gap-6 lg:grid-cols-3">
        {strategies.map((strategy) => {
          const isCheapest =
            strategy.allPriced &&
            cheapest?.allPriced &&
            strategy.id === cheapest.id;

          return (
            <div
              key={strategy.id}
              className={`rounded-lg border p-5 ${
                isCheapest
                  ? "border-green-500 bg-green-50 dark:border-green-600 dark:bg-green-950/30"
                  : "border-zinc-200 dark:border-zinc-800"
              }`}
            >
              <div className="mb-1 flex items-center gap-2">
                <h2 className="text-lg font-bold">
                  Estrategia {strategy.id}
                </h2>
                {isCheapest && (
                  <span className="rounded bg-green-600 px-2 py-0.5 text-xs font-semibold text-white">
                    Mas barata
                  </span>
                )}
              </div>
              <p className="mb-1 text-sm font-medium">{strategy.name}</p>
              <p className="mb-4 text-xs text-zinc-500">
                {strategy.description}
              </p>

              {/* Legs breakdown */}
              <div className="mb-4 space-y-2">
                {strategy.legs.map((leg, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between rounded bg-zinc-50 px-3 py-2 text-sm dark:bg-zinc-900"
                  >
                    <div>
                      <span className="mr-2 text-xs font-semibold text-zinc-400">
                        {leg.routeId}
                      </span>
                      <span>{leg.label}</span>
                    </div>
                    <div className="text-right">
                      {leg.latestPrice != null ? (
                        <span className="font-medium">
                          ${leg.latestPrice.toLocaleString("es-MX")}
                        </span>
                      ) : (
                        <span className="text-zinc-400">Sin precio</span>
                      )}
                      {leg.airline && (
                        <span className="ml-2 text-xs text-zinc-400">
                          {leg.airline}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Total */}
              <div className="border-t border-zinc-200 pt-3 dark:border-zinc-700">
                {strategy.total != null ? (
                  <div className="text-right">
                    <span className="text-sm text-zinc-500">Total: </span>
                    <span
                      className={`text-2xl font-bold ${
                        isCheapest
                          ? "text-green-600 dark:text-green-400"
                          : ""
                      }`}
                    >
                      ${strategy.total.toLocaleString("es-MX")} MXN
                    </span>
                  </div>
                ) : (
                  <p className="text-right text-sm text-zinc-400">
                    Faltan precios para calcular total
                  </p>
                )}
              </div>

              {/* Savings vs most expensive */}
              {strategy.allPriced && cheapest?.allPriced && !isCheapest && cheapest.total != null && strategy.total != null && (
                <p className="mt-2 text-right text-xs text-zinc-500">
                  +${(strategy.total - cheapest.total).toLocaleString("es-MX")}{" "}
                  vs la mas barata
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
