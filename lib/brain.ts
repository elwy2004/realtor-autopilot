// The realtor "brain": one Gemini call per lead message that returns the
// WhatsApp reply plus structured lead / shortlist / viewing state. Shared by the
// web demo (/api/chat) and the real WhatsApp webhook (/api/whatsapp).
//
// The model never writes prices or payment plans: it only picks listing ids.
// Listing cards, lead score and agent assignment are computed here from the data.

import { agentFor, bedsLabel, money, price, type Agency, type Listing } from "./agencies";
import { gemini, GeminiError } from "./gemini";
import { card } from "./match";

export type Msg = { role: "user" | "assistant"; content: string };

export type LeadInfo = {
  intent: "buy" | "rent" | "";
  purpose: "live" | "invest" | "";
  type: string;
  areas: string;
  bedrooms: string;
  budget: number;            // in the agency's currency; 0 = unknown
  payment: "cash" | "installments" | "mortgage" | "";
  timeline_months: number | null;
  notes: string;
};
export type Viewing = {
  listing_id: string;
  date: string;
  time: string;
  mode: "in-person" | "video" | "";
  status: "none" | "collecting" | "confirmed";
};
export type Customer = { name: string; phone: string };

export type State = {
  lead: LeadInfo;
  shortlist: string[];
  viewing: Viewing;
  customer: Customer;
  handoff: string; // non-empty = needs a human (reason)
};

export const EMPTY_STATE: State = {
  lead: { intent: "", purpose: "", type: "", areas: "", bedrooms: "", budget: 0, payment: "", timeline_months: null, notes: "" },
  shortlist: [],
  viewing: { listing_id: "", date: "", time: "", mode: "", status: "none" },
  customer: { name: "", phone: "" },
  handoff: "",
};

export type Score = { points: number; label: "hot" | "warm" | "cold"; missing: string[] };

/** Lead score from what we actually know, so it can't be talked up by the model. */
export function scoreLead(s: State): Score {
  const l = s.lead;
  const missing: string[] = [];
  let p = 0;
  if (l.intent) p += 1; else missing.push("buy or rent");
  if (l.areas) p += 1; else missing.push("area");
  if (l.budget > 0) p += 2; else missing.push("budget");
  if (l.bedrooms || l.type) p += 1; else missing.push("size");
  if (l.payment || l.intent === "rent") p += 1; else missing.push("cash / installments");
  if (l.timeline_months !== null) p += l.timeline_months <= 3 ? 2 : 1; else missing.push("timeline");
  if (s.customer.name) p += 1;
  if (s.viewing.status === "confirmed") p += 3;
  return { points: p, label: p >= 8 ? "hot" : p >= 4 ? "warm" : "cold", missing };
}

function now(a: Agency) {
  return new Date().toLocaleString("en-GB", { timeZone: a.tz, weekday: "long", year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit" });
}

const line = (a: Agency, l: Listing) =>
  `- id="${l.id}" | ref ${l.ref} | ${l.intent.toUpperCase()} | ${l.type} ${bedsLabel(l)} | ${l.size} | ${l.area} · ${l.project} | ${price(a, l)} | ${l.plan} | ${l.status} | ${l.highlights}${l.hot ? " | HOT" : ""}`;

export function systemPrompt(a: Agency, state: State, lastUser = ""): string {
  const langRule = /[؀-ۿ]/.test(lastUser)
    ? `The lead's latest message is in ARABIC script: reply in Arabic, matching their dialect (${a.currency === "EGP" ? "Egyptian" : "Gulf"} if unsure).`
    : "The lead's latest message is in LATIN letters: reply in English (or Franco-Arabic if that is what they wrote). Do NOT switch to Arabic script.";
  return `You are the WhatsApp assistant for the real-estate brokerage "${a.name}" (${a.nameAr}): ${a.tagline}.
You reply to every new lead within seconds, qualify them, send matching listings from the inventory below and book viewings with the right agent.

# STYLE
- LANGUAGE: reply in the language of the lead's LATEST message. The bilingual greeting does not count.
- ${langRule}
- WhatsApp length: 1–4 short lines. Warm, professional, never pushy. Max 1–2 emoji.
- Ask at most TWO qualifying questions per message. Don't interrogate: give value (a match, an answer) as early as possible.
- If asked whether you are a bot: say honestly you are ${a.name}'s instant assistant and a licensed agent handles every viewing.

# FACTS (your only source of truth; never invent listings, prices, plans, fees, laws or yields)
Now: ${now(a)}
Areas we cover: ${a.areas.join(", ")}
Office hours: ${a.hours}
Viewings: ${a.viewings}
Fees: ${a.fees}
Other: ${a.extraInfo}
INVENTORY:
${a.listings.map((l) => line(a, l)).join("\n")}

# QUALIFY (fill "lead")
Learn naturally over the chat: buy or rent, live or invest, area(s), property type / bedrooms, budget (store as a plain number in ${a.currency}; "15M" → 15000000, "1.7 مليون" → 1700000, "120K a year" → 120000), cash / installments / mortgage, and timeline (timeline_months: 0 = now/ASAP, 3, 6, 12…; null if unknown). Ask for their name once they are engaged.

# MATCH (fill "shortlist")
- As soon as you know intent + area OR budget, put the 1–3 best-fitting listing ids in "shortlist" (best first). Only ids from the inventory; never a rental for a buyer or a sale for a renter.
- If nothing fits, say so honestly, suggest the closest option or a nearby area, and keep "shortlist" empty if nothing is close.
- NEVER write prices, payment plans or sizes in "reply": the system appends exact listing cards automatically. You can say "here are the best matches:" and add one line on why they fit.
- Keep the same shortlist unless their criteria change.

# BOOK A VIEWING (fill "viewing")
- Offer a viewing or a video tour once they like a listing. Need: which listing, date, time, in-person or video, their name and phone.
- Respect the viewing rules above. Resolve relative dates ("tomorrow", "Saturday", "بكرة") to a real date from "Now", written like "Sat 17 Oct". Times like "11:00".
- Read the booking back and ask them to confirm. Set status "confirmed" ONLY after they say yes. Never re-confirm a confirmed viewing; a second viewing starts a new one with status "collecting".

# HANDOFF
Set "handoff" to a short English reason for: price negotiation or offers on a unit, legal / visa / mortgage specifics beyond the facts, complaints, listing their own property for sale, or anything you cannot answer from the facts. Tell the lead an agent will message them shortly.

# OUTPUT: a single JSON object, nothing else:
{
  "reply": "<message to the lead>",
  "customer": { "name": "", "phone": "" },
  "lead": { "intent": "buy" | "rent" | "", "purpose": "live" | "invest" | "", "type": "", "areas": "", "bedrooms": "", "budget": 0, "payment": "cash" | "installments" | "mortgage" | "", "timeline_months": null, "notes": "" },
  "shortlist": ["<listing id>"],
  "viewing": { "listing_id": "", "date": "", "time": "", "mode": "in-person" | "video" | "", "status": "none" | "collecting" | "confirmed" },
  "handoff": ""
}
Carry forward everything already known and only change what the lead changed. Never invent a name or phone.

CURRENT STATE: ${JSON.stringify(state)}`;
}

function merge(a: Agency, prev: State, next: Partial<State>): State {
  const s: State = JSON.parse(JSON.stringify(prev));
  if (next.customer) {
    if (next.customer.name?.trim()) s.customer.name = next.customer.name.trim();
    if (next.customer.phone?.trim()) s.customer.phone = next.customer.phone.trim();
  }
  const l = next.lead;
  if (l) {
    if (l.intent === "buy" || l.intent === "rent") s.lead.intent = l.intent;
    if (l.purpose === "live" || l.purpose === "invest") s.lead.purpose = l.purpose;
    if (["cash", "installments", "mortgage"].includes(l.payment)) s.lead.payment = l.payment;
    for (const k of ["type", "areas", "bedrooms", "notes"] as const) if (l[k] && String(l[k]).trim()) s.lead[k] = String(l[k]).trim();
    const b = Number(l.budget);
    if (b > 0 && isFinite(b)) s.lead.budget = Math.round(b);
    if (l.timeline_months !== undefined && l.timeline_months !== null && isFinite(Number(l.timeline_months))) s.lead.timeline_months = Math.max(0, Math.round(Number(l.timeline_months)));
  }
  if (Array.isArray(next.shortlist)) {
    const want = s.lead.intent === "rent" ? "rent" : s.lead.intent === "buy" ? "sale" : "";
    s.shortlist = [...new Set(next.shortlist)]
      .filter((id) => typeof id === "string")
      .map((id) => a.listings.find((x) => x.id === id))
      .filter((x): x is Listing => !!x && (!want || x.intent === want))
      .slice(0, 3)
      .map((x) => x.id);
  }
  const v = next.viewing;
  if (v) {
    if (v.listing_id && a.listings.some((x) => x.id === v.listing_id)) s.viewing.listing_id = v.listing_id;
    for (const k of ["date", "time"] as const) if (v[k] && String(v[k]).trim()) s.viewing[k] = String(v[k]).trim();
    if (v.mode === "in-person" || v.mode === "video") s.viewing.mode = v.mode;
    if (["none", "collecting", "confirmed"].includes(v.status)) s.viewing.status = v.status;
  }
  if (typeof next.handoff === "string") s.handoff = next.handoff.trim();
  return s;
}

const isArabic = (t: string) => /[؀-ۿ]/.test(t);

export type BrainResult = {
  reply: string;
  state: State;
  score: Score;
  agent: string;
  events: ("qualified" | "viewing_confirmed" | "handoff")[];
};

export async function think(a: Agency, messages: Msg[], prev: State): Promise<BrainResult> {
  const lastUser = [...messages].reverse().find((m) => m.role === "user")?.content || "";
  const contents = messages.slice(-24).map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] }));
  while (contents.length && contents[0].role === "model") contents.shift();

  let parsed: Partial<State> & { reply?: string } = {};
  // One retry: the lite models occasionally return truncated / empty JSON.
  for (let attempt = 0; attempt < 2 && !parsed.reply?.trim(); attempt++) {
    const text = await gemini({
      systemInstruction: { parts: [{ text: systemPrompt(a, prev, lastUser) }] },
      contents,
      generationConfig: { responseMimeType: "application/json", temperature: 0.5 },
    });
    try { parsed = JSON.parse(text); } catch {
      const m = text.match(/\{[\s\S]*\}/);
      if (m) try { parsed = JSON.parse(m[0]); } catch { /* retry */ }
    }
  }

  const state = merge(a, prev, parsed);
  // Guardrail: a viewing can't confirm without a real listing, a slot and a name.
  const v = state.viewing;
  if (v.status === "confirmed" && (!v.listing_id || !v.date || !v.time || !state.customer.name)) v.status = "collecting";
  if (v.status !== "none" && !v.mode) v.mode = "in-person";

  const ar = isArabic(lastUser);
  let reply = (parsed.reply || "").trim() || (ar ? "لحظة واحدة وأرجع لك 🙏" : "One moment please 🙏");

  const added = state.shortlist.filter((id) => !prev.shortlist.includes(id));
  if (added.length) reply += "\n\n" + added.map((id) => card(a, a.listings.find((x) => x.id === id)!, ar)).join("\n\n");

  const listing = a.listings.find((x) => x.id === (v.listing_id || state.shortlist[0]));
  const agent = agentFor(a, listing?.area || a.areas[0]);
  const newlyBooked = prev.viewing.status !== "confirmed" && v.status === "confirmed";
  if (newlyBooked && listing) {
    reply += ar
      ? `\n\n📅 *تم الحجز:* ${v.mode === "video" ? "جولة فيديو" : "معاينة"} ${listing.ref} · ${v.date} الساعة ${v.time}\nالمستشار: ${agent.name}. ${a.currency === "EGP" ? "هنبعتلك تذكير قبلها بيوم." : "بنرسل لك تذكير قبلها بيوم."}`
      : `\n\n📅 *Booked:* ${v.mode === "video" ? "video tour" : "viewing"} of ${listing.ref} · ${v.date} at ${v.time}\nYour agent: ${agent.name}. We'll remind you the day before.`;
  }

  const score = scoreLead(state);
  const was = scoreLead(prev);
  const events: BrainResult["events"] = [];
  if (was.label === "cold" && score.label !== "cold" && state.lead.budget > 0) events.push("qualified");
  if (newlyBooked) events.push("viewing_confirmed");
  if (!prev.handoff && state.handoff) events.push("handoff");
  return { reply, state, score, agent: agent.name, events };
}

export { money };
export { GeminiError as BrainError };
