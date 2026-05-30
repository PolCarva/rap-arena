import { NextResponse } from "next/server";
import { createSignal, getSignals } from "@/server/store";

export const runtime = "nodejs";

export async function GET(request: Request, context: { params: Promise<{ battleId: string }> }) {
  const { battleId } = await context.params;
  const url = new URL(request.url);
  const receiverRole = url.searchParams.get("receiverRole");
  const after = url.searchParams.get("after");

  if (!receiverRole) {
    return NextResponse.json({ error: "Missing receiverRole" }, { status: 400 });
  }

  return NextResponse.json(await getSignals({ battleId, receiverRole, after }));
}

export async function POST(request: Request, context: { params: Promise<{ battleId: string }> }) {
  const { battleId } = await context.params;
  const body = (await request.json()) as {
    senderRole?: string;
    receiverRole?: string;
    type?: string;
    payload?: unknown;
  };

  if (!body.senderRole || !body.receiverRole || !body.type) {
    return NextResponse.json({ error: "Missing signaling fields" }, { status: 400 });
  }

  const signal = await createSignal({
    battleId,
    senderRole: body.senderRole,
    receiverRole: body.receiverRole,
    type: body.type,
    payload: body.payload ?? {}
  });

  if (!signal) return NextResponse.json({ error: "Battle not found" }, { status: 404 });
  return NextResponse.json(signal);
}
