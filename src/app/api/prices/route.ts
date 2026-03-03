import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { priceSnapshots } from "@/lib/db/schema";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const {
    routeId,
    price,
    currency,
    airline,
    stops,
    durationMinutes,
    departureDate,
    returnDate,
    bookingUrl,
    source,
  } = body;

  if (!routeId || price == null) {
    return NextResponse.json(
      { error: "routeId and price are required" },
      { status: 400 }
    );
  }

  const result = db
    .insert(priceSnapshots)
    .values({
      routeId,
      source: source ?? "manual",
      price,
      currency: currency ?? "MXN",
      airline: airline ?? null,
      stops: stops ?? null,
      durationMinutes: durationMinutes ?? null,
      departureDate: departureDate ?? null,
      returnDate: returnDate ?? null,
      bookingUrl: bookingUrl ?? null,
    })
    .run();

  return NextResponse.json(
    { ok: true, id: Number(result.lastInsertRowid) },
    { status: 201 }
  );
}
