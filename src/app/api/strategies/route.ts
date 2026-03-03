import { NextResponse } from "next/server";
import { calculateStrategies } from "@/lib/strategies/calculator";

export async function GET() {
  const results = calculateStrategies();
  return NextResponse.json(results);
}
