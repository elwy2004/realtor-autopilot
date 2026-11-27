import { NextRequest, NextResponse } from "next/server";
import { getAgency } from "@/lib/agencies";
import { gemini } from "@/lib/gemini";
import { adPlan, fallbackAds, listingFacts, type AdVariant } from "@/lib/ads";

export const runtime = "nodejs";
export const maxDuration = 60;

// Step 0: writes 3 Meta ad variants (EN + AR) for one listing, grounded in its facts.
export async function POST(req: NextRequest) {
  const { agencyId, listingId } = await req.json();
  const a = getAgency(agencyId);
  const l = a.listings.find((x) => x.id === listingId) || a.listings[0];
  const plan = adPlan(a, l, req.nextUrl.origin);
  const dialect = a.currency === "EGP" ? "Egyptian Arabic" : "Gulf Arabic";
  const prompt = `You write Meta (Facebook/Instagram) lead ads for the real-estate brokerage "${a.name}" in ${a.city}.
Listing facts (the ONLY facts you may use): ${listingFacts(a, l)}

Write 3 ad variants, each with a different angle: 1) payment plan / price, 2) lifestyle & location, 3) investment or "find your home in 30 seconds" (pick what fits this unit).
Each variant: "primary" (English, max 3 short lines, first line is the hook, end with a soft CTA like "Tap to get the details on WhatsApp"), "headline" (English, max 40 chars), "primary_ar" and "headline_ar" (same idea in natural ${dialect}, not a literal translation).
Rules: never invent prices, discounts, yields, deadlines, amenities or developer names beyond the facts. No ALL CAPS, max 2 emoji per variant, no "guaranteed returns". Meta housing-ad rules: never target or mention age, gender, religion, family status or nationality preferences.
Return JSON: {"variants":[{"angle":"","primary":"","headline":"","primary_ar":"","headline_ar":""}]}`;
  let variants: AdVariant[] = [];
  let ai = false;
  try {
    const text = await gemini({ contents: [{ role: "user", parts: [{ text: prompt }] }], generationConfig: { responseMimeType: "application/json", temperature: 0.8 } });
    const v = JSON.parse(text).variants;
    if (Array.isArray(v) && v.length && v.every((x) => x.primary && x.headline)) { variants = v.slice(0, 3); ai = true; }
  } catch { /* fallback below */ }
  if (!variants.length) variants = fallbackAds(a, l);
  return NextResponse.json({ variants, plan, ai });
}
