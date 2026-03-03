import { NextRequest, NextResponse } from "next/server";
import { checkCredentials, createSession } from "@/lib/auth";

export async function POST(request: NextRequest) {
  const { user, password } = await request.json();

  if (!checkCredentials(user, password)) {
    return NextResponse.json(
      { error: "Invalid credentials" },
      { status: 401 }
    );
  }

  await createSession();

  return NextResponse.json({ ok: true });
}
