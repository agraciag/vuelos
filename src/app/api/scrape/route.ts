import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { routes, priceSnapshots } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { scrapeRoute } from "@/lib/scraper/google-flights";
import type { Route } from "@/lib/db/schema";

/**
 * Scrape Google Flights for all routes and store cheapest prices.
 * GET /api/scrape — scrape all routes
 * GET /api/scrape?route=R1 — scrape a single route
 */
export async function GET(request: NextRequest) {
  const routeId = request.nextUrl.searchParams.get("route");

  let targetRoutes: Route[];
  if (routeId) {
    const route = db
      .select()
      .from(routes)
      .where(eq(routes.id, routeId))
      .get();
    if (!route) {
      return NextResponse.json({ error: "Route not found" }, { status: 404 });
    }
    targetRoutes = [route];
  } else {
    targetRoutes = db.select().from(routes).all();
  }

  const results: {
    routeId: string;
    status: string;
    flightsFound?: number;
    cheapest?: { price: number; airline: string };
  }[] = [];

  for (const route of targetRoutes) {
    try {
      // Use the midpoint of the date range
      const depDate = midDate(route.departureDateFrom, route.departureDateTo);
      const retDate =
        route.returnDateFrom && route.returnDateTo
          ? midDate(route.returnDateFrom, route.returnDateTo)
          : undefined;

      const result = await scrapeRoute({
        origin: route.origin,
        destination: route.destination,
        departureDate: depDate,
        returnDate: retDate,
        adults: route.adults,
        children: route.children || undefined,
        tripType: route.tripType as "one_way" | "round_trip",
      });

      // Store the cheapest as a snapshot
      if (result.cheapest) {
        db.insert(priceSnapshots)
          .values({
            routeId: route.id,
            source: "google_flights",
            price: result.cheapest.price,
            currency: result.cheapest.currency,
            airline: result.cheapest.airline || null,
            stops: result.cheapest.stops >= 0 ? result.cheapest.stops : null,
            durationMinutes: result.cheapest.durationMinutes || null,
            departureDate: depDate,
            returnDate: retDate ?? null,
          })
          .run();
      }

      results.push({
        routeId: route.id,
        status: "ok",
        flightsFound: result.flights.length,
        cheapest: result.cheapest
          ? {
              price: result.cheapest.price,
              airline: result.cheapest.airline,
            }
          : undefined,
      });

      // Respectful delay between routes (3-6 seconds)
      if (targetRoutes.length > 1) {
        await new Promise((r) =>
          setTimeout(r, 3000 + Math.random() * 3000)
        );
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      results.push({ routeId: route.id, status: `error: ${message}` });
    }
  }

  return NextResponse.json({ ok: true, results });
}

function midDate(from: string, to: string): string {
  const f = new Date(from).getTime();
  const t = new Date(to).getTime();
  const mid = new Date((f + t) / 2);
  return mid.toISOString().split("T")[0];
}
