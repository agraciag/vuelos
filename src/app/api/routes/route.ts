import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { routes, priceSnapshots } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";

export async function GET() {
  const allRoutes = db.select().from(routes).all();

  // Attach latest price for each route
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

  return NextResponse.json(routesWithPrices);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { id, label, origin, destination, tripType, departureDateFrom, departureDateTo, returnDateFrom, returnDateTo, adults, children, infants } = body;

  if (!id || !label || !origin || !destination || !departureDateFrom || !departureDateTo) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  db.insert(routes)
    .values({
      id,
      label,
      origin,
      destination,
      tripType: tripType ?? "one_way",
      departureDateFrom,
      departureDateTo,
      returnDateFrom: returnDateFrom ?? null,
      returnDateTo: returnDateTo ?? null,
      adults: adults ?? 1,
      children: children ?? 0,
      infants: infants ?? 0,
    })
    .run();

  return NextResponse.json({ ok: true, id }, { status: 201 });
}

export async function PUT(request: NextRequest) {
  const body = await request.json();
  const { id, ...updates } = body;

  if (!id) {
    return NextResponse.json({ error: "Missing route id" }, { status: 400 });
  }

  db.update(routes).set(updates).where(eq(routes.id, id)).run();

  return NextResponse.json({ ok: true });
}

export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");

  if (!id) {
    return NextResponse.json({ error: "Missing route id" }, { status: 400 });
  }

  // Delete related snapshots first
  db.delete(priceSnapshots).where(eq(priceSnapshots.routeId, id)).run();
  db.delete(routes).where(eq(routes.id, id)).run();

  return NextResponse.json({ ok: true });
}
