// Native Meta (Facebook / Instagram) Lead Ads webhook: an instant-form lead gets
// a WhatsApp message seconds later, no Make/Zapier needed.
// Setup: README.md → "Meta Lead Ads".
import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import { agency } from "@/lib/notify";
import { intake } from "@/lib/intake";
import { normalizePhone, validPhone, type Answers } from "@/lib/match";
import { firstSeen } from "@/lib/store";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function GET(req: NextRequest) {
  const p = req.nextUrl.searchParams;
  if (p.get("hub.mode") === "subscribe" && p.get("hub.verify_token") === process.env.META_VERIFY_TOKEN) {
    return new NextResponse(p.get("hub.challenge") || "", { status: 200 });
  }
  return new NextResponse("Forbidden", { status: 403 });
}

type Field = { name: string; values: string[] };

/** Maps Meta's form fields (standard + our custom questions) to the funnel answers. */
function toAnswers(fields: Field[]): { name: string; phone: string; answers: Partial<Answers> } {
  const get = (re: RegExp) => fields.find((f) => re.test(f.name))?.values?.[0] || "";
  const budget = Number(get(/budget|ميزانية/i).replace(/[^\d.]/g, "")) || 0;
  const beds = get(/bed|غرف/i);
  const intent = /rent|ايجار|إيجار/i.test(get(/intent|buy_or_rent|looking/i)) ? "rent" : "buy";
  const tl = get(/timeline|when|موعد/i);
  return {
    name: get(/full_name|^name$|first_name/i) || "there",
    phone: get(/phone/i),
    answers: {
      intent,
      area: get(/area|location|منطقة/i),
      beds: beds ? (/studio|استوديو/i.test(beds) ? 0 : parseInt(beds) || null) : null,
      budget: budget < 1000 && budget > 0 ? budget * 1_000_000 : budget, // "15" in a millions dropdown
      payment: /install|تقسيط/i.test(get(/payment|دفع/i)) ? "installments" : /cash|كاش/i.test(get(/payment|دفع/i)) ? "cash" : /mortgage|تمويل/i.test(get(/payment|دفع/i)) ? "mortgage" : "",
      timeline: /asap|now|فور/i.test(tl) ? 0 : parseInt(tl) || null,
    },
  };
}

export async function POST(req: NextRequest) {
  const raw = await req.text();
  const secret = process.env.META_APP_SECRET;
  if (secret) {
    const sig = req.headers.get("x-hub-signature-256") || "";
    const expected = "sha256=" + crypto.createHmac("sha256", secret).update(raw).digest("hex");
    if (sig.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) {
      return new NextResponse("Bad signature", { status: 401 });
    }
  }
  let body: any; // eslint-disable-line @typescript-eslint/no-explicit-any
  try { body = JSON.parse(raw); } catch { return NextResponse.json({ ok: true }); }
  const a = agency();

  for (const entry of body?.entry || []) for (const ch of entry?.changes || []) {
    if (ch.field !== "leadgen") continue;
    const id = ch.value?.leadgen_id;
    if (!id || !(await firstSeen(`lg:${id}`))) continue;
    const res = await fetch(`https://graph.facebook.com/v22.0/${id}?fields=field_data,ad_name,campaign_name,form_id&access_token=${process.env.META_PAGE_TOKEN}`);
    if (!res.ok) continue;
    const lead = await res.json();
    const { name, phone, answers } = toAnswers(lead.field_data || []);
    const digits = normalizePhone(a, phone);
    if (!validPhone(digits)) continue;
    await intake(a, { name, phone: digits, source: "Facebook lead ad", answers, utm: { utm_campaign: lead.campaign_name || "", utm_content: lead.ad_name || "" } });
  }
  return NextResponse.json({ ok: true });
}
