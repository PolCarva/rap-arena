import { NextResponse } from "next/server";
import { getBootstrap } from "@/server/store";

export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json(await getBootstrap());
}
