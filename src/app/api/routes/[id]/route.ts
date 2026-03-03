import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { routes, priceSnapshots } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const route = db.select().from(routes).where(eq(routes.id, id)).get();

  if (!route) {
    return NextResponse.json({ error: "Route not found" }, { status: 404 });
  }

  const snapshots = db
    .select()
    .from(priceSnapshots)
    .where(eq(priceSnapshots.routeId, id))
    .orderBy(desc(priceSnapshots.capturedAt))
    .all();

  return NextResponse.json({ route, snapshots });
}
