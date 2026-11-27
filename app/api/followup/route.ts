import { NextRequest, NextResponse } from "next/server";
import { getAgency } from "@/lib/agencies";
import { gemini } from "@/lib/gemini";

export const runtime = "nodejs";

// Step 4: writes ONE follow-up WhatsApp template with {name} and {wants}
// placeholders; the page personalises it per lead.
export async function POST(req: NextRequest) {
  const { agencyId, hook, segment, language } = await req.json();
  const a = getAgency(agencyId);
  const lang = language === "ar" ? (a.currency === "EGP" ? "Egyptian Arabic" : "Gulf Arabic") : "English";
  const fallback = language === "ar"
    ? `أهلاً {name} 👋 معاك ${a.nameAr}. لسه بتدور على {wants}؟ ${hook}. تحب أبعتلك التفاصيل أو نحجز معاينة؟`
    : `Hi {name} 👋 it's ${a.name}. Still looking for {wants}? ${hook}. Want me to send the details or book you a viewing?`;
  if (!process.env.GEMINI_API_KEY || !String(hook || "").trim()) return NextResponse.json({ template: fallback, ai: false });

  const prompt = `Write ONE WhatsApp follow-up message from the real-estate brokerage "${a.name}" (${a.tagline}) in ${lang}, to a lead who went quiet.
Segment: ${segment}. Reason to reach out now: ${hook}.
Rules: max 3 short lines, personal and helpful, not salesy or pushy, max 2 emoji. Use the placeholders {name} (first name) and {wants} (what they were looking for, e.g. "a 3BR in New Cairo") exactly once each.
End with an easy question they can answer in one word (no links). Don't invent prices, discounts, deadlines or listings beyond the reason given.
Return JSON: {"template": "..."}`;
  try {
    const text = await gemini({ contents: [{ role: "user", parts: [{ text: prompt }] }], generationConfig: { responseMimeType: "application/json", temperature: 0.8 } });
    const t = JSON.parse(text).template;
    if (typeof t === "string" && t.includes("{name}")) return NextResponse.json({ template: t, ai: true });
  } catch { /* use fallback */ }
  return NextResponse.json({ template: fallback, ai: false });
}
