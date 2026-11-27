import { NextRequest, NextResponse } from "next/server";
import { getAgency } from "@/lib/agencies";
import { think, BrainError, EMPTY_STATE, type Msg, type State } from "@/lib/brain";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const a = getAgency(body.agencyId);
    const messages: Msg[] = (body.messages || []).filter((m: Msg) => m && typeof m.content === "string").slice(-30);
    const state: State = body.state ? { ...EMPTY_STATE, ...body.state } : EMPTY_STATE;
    const out = await think(a, messages, state);
    return NextResponse.json(out);
  } catch (e) {
    const status = e instanceof BrainError ? e.status : 500;
    return NextResponse.json({ error: e instanceof Error ? e.message : "Something went wrong" }, { status });
  }
}
