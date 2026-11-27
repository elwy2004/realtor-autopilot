// Public endpoint behind the quiz funnel (/find/[agency]) and listing pages (/l/[agency]/[ref]).
import { NextRequest, NextResponse } from "next/server";
import { getAgency, AGENCIES } from "@/lib/agencies";
import { intake } from "@/lib/intake";
import { normalizePhone, validPhone, type Answers } from "@/lib/match";

export const runtime = "nodejs";

const hits = new Map<string, number[]>(); // light per-instance rate limit

export async function POST(req: NextRequest) {
  const b = await req.json().catch(() => ({}));
  if (b.website) return NextResponse.json({ ok: true }); // honeypot: bots fill every field
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] || "?";
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 10 * 60_000);
  if (recent.length >= 8) return NextResponse.json({ error: b.ar ? "محاولات كتير، جرّب تاني بعد شوية." : "Too many requests, please try again later." }, { status: 429 });
  hits.set(ip, [...recent, now]);

  const ar = !!b.ar;
  const E = (en: string, arMsg: string) => (ar ? arMsg : en);
  if (!AGENCIES.some((x) => x.id === b.agencyId)) return NextResponse.json({ error: "Unknown agency" }, { status: 400 });
  const a = getAgency(b.agencyId);
  const name = String(b.name || "").trim().slice(0, 80);
  const phone = normalizePhone(a, String(b.phone || ""));
  if (name.length < 2) return NextResponse.json({ error: E("Please enter your name.", "من فضلك اكتب اسمك.") }, { status: 400 });
  if (!validPhone(phone)) return NextResponse.json({ error: E("Please enter a valid WhatsApp number.", "من فضلك اكتب رقم واتساب صحيح.") }, { status: 400 });
  if (b.consent !== true) return NextResponse.json({ error: E("Please tick the box so we can contact you.", "من فضلك علّم على الموافقة عشان نقدر نتواصل معاك.") }, { status: 400 });

  const answers: Partial<Answers> = b.answers && typeof b.answers === "object" ? b.answers : {};
  const utm = Object.fromEntries(Object.entries(b.utm || {}).filter(([k, v]) => /^utm_|^fbclid$/.test(k) && typeof v === "string").map(([k, v]) => [k, String(v).slice(0, 120)]));
  const out = await intake(a, { name, phone, source: String(b.source || "Website").slice(0, 40), ref: b.ref ? String(b.ref) : undefined, answers, utm }, !!b.ar);
  return NextResponse.json({ ok: true, phone, whatsappSent: out.whatsappSent });
}
