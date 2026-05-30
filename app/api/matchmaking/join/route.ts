import { NextResponse } from "next/server";
import { createMatch } from "@/server/store";
import type { BattleConfig } from "@/lib/mock-data";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const config = (await request.json()) as BattleConfig;
  if (!config?.modeId || !config?.beat) {
    return NextResponse.json({ error: "Missing battle config" }, { status: 400 });
  }

  return NextResponse.json(await createMatch(config));
}
