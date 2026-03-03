import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { routes, priceSnapshots } from "@/lib/db/schema";
import { searchFlights, parseDuration } from "@/lib/amadeus/search";
import type { Route } from "@/lib/db/schema";

/**
 * Cron endpoint: fetch prices from Amadeus for all routes.
 * Call via GET /api/cron/fetch-prices
 * Optionally pass ?secret=YOUR_CRON_SECRET for protection.
 */
export async function GET(request: NextRequest) {
  const secret = request.nextUrl.searchParams.get("secret");
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret && secret !== cronSecret) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Check if Amadeus credentials are configured
  if (!process.env.AMADEUS_CLIENT_ID || !process.env.AMADEUS_CLIENT_SECRET) {
    return NextResponse.json(
      { error: "Amadeus credentials not configured. Set AMADEUS_CLIENT_ID and AMADEUS_CLIENT_SECRET." },
      { status: 503 }
    );
  }

  const allRoutes = db.select().from(routes).all();
  const results: { routeId: string; status: string; cheapest?: number }[] = [];

  for (const route of allRoutes) {
    try {
      const cheapest = await fetchCheapestForRoute(route);
      if (cheapest) {
        results.push({ routeId: route.id, status: "ok", cheapest: cheapest.price });
      } else {
        results.push({ routeId: route.id, status: "no_results" });
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      results.push({ routeId: route.id, status: `error: ${message}` });
    }
  }

  return NextResponse.json({ ok: true, results });
}

async function fetchCheapestForRoute(route: Route) {
  // Use the middle of the date range for search
  const departureDate = midDate(route.departureDateFrom, route.departureDateTo);
  const returnDate =
    route.returnDateFrom && route.returnDateTo
      ? midDate(route.returnDateFrom, route.returnDateTo)
      : undefined;

  const offers = await searchFlights({
    originLocationCode: route.origin,
    destinationLocationCode: route.destination,
    departureDate,
    returnDate,
    adults: route.adults,
    children: route.children || undefined,
    infants: route.infants || undefined,
    currencyCode: "MXN",
    max: 3,
  });

  if (offers.length === 0) return null;

  // Pick the cheapest offer
  const cheapest = offers.reduce((best, offer) =>
    parseFloat(offer.price.grandTotal) < parseFloat(best.price.grandTotal)
      ? offer
      : best
  );

  const itinerary = cheapest.itineraries[0];
  const totalStops = itinerary
    ? itinerary.segments.length - 1
    : null;
  const duration = itinerary
    ? parseDuration(itinerary.duration)
    : null;

  db.insert(priceSnapshots)
    .values({
      routeId: route.id,
      source: "amadeus",
      price: parseFloat(cheapest.price.grandTotal),
      currency: cheapest.price.currency,
      airline: cheapest.validatingAirlineCodes?.[0] ?? null,
      stops: totalStops,
      durationMinutes: duration,
      departureDate,
      returnDate: returnDate ?? null,
    })
    .run();

  return { price: parseFloat(cheapest.price.grandTotal) };
}

function midDate(from: string, to: string): string {
  const f = new Date(from).getTime();
  const t = new Date(to).getTime();
  const mid = new Date((f + t) / 2);
  return mid.toISOString().split("T")[0];
}
