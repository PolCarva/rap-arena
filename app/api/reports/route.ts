import { NextResponse } from "next/server";
import { createReport } from "@/server/store";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = (await request.json()) as { battleId?: string; target?: string; reason?: string };
  if (!body.target || !body.reason) {
    return NextResponse.json({ error: "Missing target or reason" }, { status: 400 });
  }

  return NextResponse.json(await createReport({ battleId: body.battleId, target: body.target, reason: body.reason }));
}
