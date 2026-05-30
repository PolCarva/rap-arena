import { NextResponse } from "next/server";
import { getBattle } from "@/server/store";

export const runtime = "nodejs";

export async function GET(_request: Request, context: { params: Promise<{ battleId: string }> }) {
  const { battleId } = await context.params;
  const room = await getBattle(battleId);
  if (!room) return NextResponse.json({ error: "Battle not found" }, { status: 404 });
  return NextResponse.json(room);
}
