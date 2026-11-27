// Step 0 (lead generation) helpers shared by the quiz funnel, listing pages,
// the capture API, Meta Lead Ads and the demo. Pure functions: safe on client + server.
import { bedsLabel, money, price, type Agency, type Listing } from "./agencies";
import { EMPTY_STATE, type State } from "./brain";

export type Answers = {
  intent: "buy" | "rent";
  area: string;            // one of agency.areas, or "" = open
  beds: number | null;     // 0 = studio, 4 = 4+, null = any
  budget: number;          // max, in the agency's currency (per month/year for rent); 0 = any
  payment: "cash" | "installments" | "mortgage" | "";
  timeline: number | null; // months; 0 = ASAP
};

export type BudgetOption = { label: string; value: number };

/** Budget choices for the quiz, per currency and intent. */
export function budgetOptions(a: Agency, intent: "buy" | "rent"): BudgetOption[] {
  const m = (n: number) => ({ label: `Up to ${money(a, n)}`, value: n });
  if (a.currency === "EGP") {
    return intent === "buy"
      ? [m(6_000_000), m(10_000_000), m(16_000_000), m(35_000_000), { label: "35M+", value: 0 }]
      : [m(40_000), m(70_000), m(120_000), { label: "120K+ / month", value: 0 }];
  }
  return intent === "buy"
    ? [m(800_000), m(1_200_000), m(2_000_000), m(4_000_000), { label: `${a.currency} 4M+`, value: 0 }]
    : [m(80_000), m(130_000), m(200_000), { label: "200K+ / year", value: 0 }];
}

/** Deterministic match score: the funnel never depends on the AI being up. */
export function matchListings(a: Agency, q: Partial<Answers>, n = 3): Listing[] {
  const want = q.intent === "rent" ? "rent" : "sale";
  return a.listings
    .filter((l) => l.intent === want)
    .map((l) => {
      let s = 0;
      if (q.area) s += l.area === q.area ? 4 : -4;
      if (q.beds !== null && q.beds !== undefined) s += l.beds === q.beds || (q.beds >= 4 && l.beds >= 4) ? 3 : Math.abs(l.beds - q.beds) === 1 ? 1 : -1;
      if (q.budget) s += l.price <= q.budget ? 3 : l.price <= q.budget * 1.15 ? 1 : -3;
      if (q.payment === "installments" && /year/i.test(l.plan)) s += 1;
      if (q.payment === "cash" && /ready/i.test(l.status)) s += 1;
      if (q.timeline !== null && q.timeline !== undefined && q.timeline <= 3 && /ready|available/i.test(l.status)) s += 1;
      if (l.hot) s += 0.5;
      return { l, s };
    })
    .sort((x, y) => y.s - x.s)
    .filter((x, i) => i < 1 || x.s >= 2) // always offer the closest one, then only real fits
    .slice(0, n)
    .map((x) => x.l);
}

/** The bot's starting state for a lead that came through the funnel: already qualified. */
export function stateFromAnswers(a: Agency, q: Partial<Answers>, name = "", phone = "", ref = ""): State {
  const s: State = JSON.parse(JSON.stringify(EMPTY_STATE));
  s.customer = { name: name.trim(), phone };
  if (q.intent) s.lead.intent = q.intent;
  if (q.area) s.lead.areas = q.area;
  if (q.beds !== null && q.beds !== undefined) s.lead.bedrooms = q.beds === 0 ? "studio" : String(q.beds);
  if (q.budget) s.lead.budget = q.budget;
  if (q.payment) s.lead.payment = q.payment;
  if (q.timeline !== null && q.timeline !== undefined) s.lead.timeline_months = q.timeline;
  const picked = a.listings.find((l) => l.ref === ref || l.id === ref);
  s.shortlist = [...new Set([...(picked ? [picked.id] : []), ...matchListings(a, q).map((l) => l.id)])].slice(0, 3);
  return s;
}

export const AR_TYPE: Record<string, string> = { Apartment: "شقة", Villa: "فيلا", "Standalone villa": "فيلا مستقلة", Townhouse: "تاون هاوس", Chalet: "شاليه", Studio: "استوديو" };

/** Isolate a Latin run inside Arabic text so "165 m²" / "New Cairo" keep their order. */
const iso = (t: string) => `\u2066${t}\u2069`;

export function card(a: Agency, l: Listing, arabic: boolean): string {
  return arabic
    ? `🏠 *${AR_TYPE[l.type] || l.type} ${l.beds ? bedsLabel(l, true) : ""} · ${iso(l.size)} · ${iso(l.area)}*\n${price(a, l, true)} · ${iso(l.plan)}\n${iso(l.status)} · ${iso(l.ref)}`
    : `🏠 *${bedsLabel(l)} ${l.type} · ${l.size} · ${l.area}*\n${price(a, l)} · ${l.plan}\n${l.status} · Ref ${l.ref}`;
}

/** First WhatsApp message to a funnel lead (free-form: sent once they open the chat). */
export function opener(a: Agency, s: State, arabic: boolean, source: string): string {
  const name = s.customer.name.split(" ")[0];
  const cards = s.shortlist.map((id) => card(a, a.listings.find((l) => l.id === id)!, arabic)).join("\n\n");
  if (arabic) {
    if (a.currency !== "EGP") return `هلا ${name || ""} 👋 معك ${a.nameAr}. شكراً لاستخدامك ${source.includes("Quiz") ? "أداة البحث" : "صفحتنا"}! هذي أنسب الوحدات لطلبك:\n\n${cards}\n\nتبي تشوف وحدة منها؟ أقدر أحجز لك معاينة أو جولة فيديو.`;
    return `أهلاً ${name || ""} 👋 معاك ${a.nameAr}. شكراً إنك استخدمت ${source.includes("Quiz") ? "أداة البحث" : "صفحتنا"}! دي أنسب الوحدات لطلبك:\n\n${cards}\n\nتحب تشوف واحدة منهم؟ أقدر أحجزلك معاينة أو جولة فيديو.`;
  }
  return `Hi ${name || "there"} 👋 it's ${a.name}. Thanks for using our ${source.includes("Quiz") ? "home finder" : "listing page"}! Here are your best matches:\n\n${cards}\n\nWant to see one of them? I can book a site visit or a video tour.`;
}

/** 01001234567 → 201001234567 (EG); 0501234567 → 971501234567 (AE) / 966501234567 (SA). */
export function normalizePhone(a: Pick<Agency, "currency">, raw: string): string {
  let d = raw.replace(/[^\d+]/g, "");
  if (d.startsWith("+")) return d.slice(1);
  if (d.startsWith("00")) return d.slice(2);
  const cc = a.currency === "EGP" ? "20" : a.currency === "SAR" ? "966" : "971";
  if (d.startsWith("0")) d = d.slice(1);
  return d.startsWith(cc) ? d : cc + d;
}

export function validPhone(digits: string): boolean {
  return /^\d{10,15}$/.test(digits);
}

// Demo hand-off: the funnel passes the captured lead to /demo in the URL.
export type DemoLead = { name: string; phone: string; answers: Partial<Answers>; ref: string; source: string; ar: boolean };
export const encodeDemoLead = (d: DemoLead) => btoa(unescape(encodeURIComponent(JSON.stringify(d)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
export function decodeDemoLead(s: string): DemoLead | null {
  try { return JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g, "+").replace(/_/g, "/"))))); } catch { return null; }
}
