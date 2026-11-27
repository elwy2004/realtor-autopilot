// Generic lead hook for sources without a native integration: portal lead
// emails (Property Finder / Bayut / Aqarmap via an email parser), website forms,
// other CRMs. Point Make/Zapier at:
//   POST /api/lead   header x-lead-secret: $LEAD_SECRET
//   { "name": "Sara", "phone": "+201001234567", "source": "Property Finder", "listing": "NG-104", "message": "..." }
import { NextRequest, NextResponse } from "next/server";
import { agency } from "@/lib/notify";
import { intake } from "@/lib/intake";
import { normalizePhone, validPhone } from "@/lib/match";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  if (!process.env.LEAD_SECRET || req.headers.get("x-lead-secret") !== process.env.LEAD_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const b = await req.json().catch(() => ({}));
  const a = agency();
  const phone = normalizePhone(a, String(b.phone || ""));
  if (!validPhone(phone)) return NextResponse.json({ error: "valid phone required" }, { status: 400 });
  const out = await intake(a, { name: String(b.name || "").trim(), phone, source: String(b.source || "Form"), ref: b.listing ? String(b.listing) : undefined, message: b.message ? String(b.message) : undefined });
  return NextResponse.json({ ok: true, whatsappSent: out.whatsappSent });
}
