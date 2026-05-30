import { NextResponse } from "next/server";
import { startBattle } from "@/server/store";

export const runtime = "nodejs";

export async function POST(_request: Request, context: { params: Promise<{ battleId: string }> }) {
  const { battleId } = await context.params;
  const battle = await startBattle(battleId);
  if (!battle) return NextResponse.json({ error: "Battle not found" }, { status: 404 });
  return NextResponse.json({ battle });
}
