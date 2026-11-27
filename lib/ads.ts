// Meta ad plans for a listing: audience + budget defaults are rules (not AI),
// so they're consistent and defensible on a sales call. Copy is written by /api/ads.
import { bedsLabel, money, price, type Agency, type Listing } from "./agencies";

export type AdVariant = { angle: string; primary: string; headline: string; primary_ar: string; headline_ar: string };
export type AdPlan = {
  objective: string;
  destination: string;
  audiences: { name: string; locations: string; age: string; notes: string }[];
  budget: string;
  compliance: string;
};

export function adPlan(a: Agency, l: Listing, site: string): AdPlan {
  const url = `${site}/l/${a.id}/${l.ref}?utm_source=meta&utm_medium=paid&utm_campaign=${encodeURIComponent(l.ref.toLowerCase())}`;
  const eg = a.currency === "EGP";
  const invest = /invest|rental|tenant|launch|yield/i.test(l.highlights + l.status) || l.beds <= 1;
  const sa = a.currency === "SAR";
  const audiences = sa
    ? [
        { name: "Riyadh residents", locations: "Riyadh city + 40 km · Arabic + English", age: "Broad 18–65+", notes: "Advantage+ audience on. Saudi Arabic copy first. Run the same creatives on Snapchat Ads, which is where most Saudi property leads come from." },
        { name: "Relocating within KSA", locations: "Jeddah, Dammam, Khobar, Qassim", age: "Broad 18–65+", notes: invest ? "Lead with off-plan launch price + payment stages." : "Lead with ready-to-move + bank financing." },
      ]
    : eg
    ? [
        { name: "Local buyers", locations: l.area === "North Coast" ? "Cairo, Giza, Alexandria" : "Cairo + Giza (all of Greater Cairo)", age: "Broad 18–65+", notes: "Advantage+ audience on, no narrow interests: let Meta find buyers from the Lead event." },
        { name: "Egyptians in the Gulf", locations: "Saudi Arabia, UAE, Kuwait, Qatar · language: Arabic", age: "Broad 18–65+", notes: "Expats buy for family and investment, often with installments. Use the Arabic copy." },
      ]
    : [
        { name: "UAE residents", locations: "Dubai, Abu Dhabi, Sharjah", age: "Broad 18–65+", notes: "Advantage+ audience on. English + Arabic ads in the same ad set." },
        { name: "Overseas investors", locations: "United Kingdom, India, Saudi Arabia, Russia, Pakistan, Egypt", age: "Broad 18–65+", notes: invest ? "Lead with yield / payment plan / Golden Visa (if 2M+)." : "Lead with lifestyle + video tour option for remote buyers." },
      ];
  return {
    objective: "Leads → Website (Pixel “Lead” event on the form) or Click-to-WhatsApp",
    destination: url,
    audiences,
    compliance: "Real-estate ads may have to run under Meta's Special Ad Category “Housing”, which locks age/gender and limits detailed targeting. That's why these audiences are location + language + Advantage+, never demographics. Tick the category whenever Ads Manager asks.",
    budget: sa ? "Start SAR 300–500/day per ad set for 7 days (plus a Snapchat test), then keep the ads with the lowest cost per qualified lead." : eg ? "Start EGP 1,000–1,500/day per ad set for 7 days, then keep the ads with the lowest cost per qualified lead." : "Start AED 150–250/day per ad set for 7 days, then scale the winners 20% every 3 days.",
  };
}

export function fallbackAds(a: Agency, l: Listing): AdVariant[] {
  const p = price(a, l), pa = price(a, l, true);
  const what = `${bedsLabel(l)} ${l.type.toLowerCase()} in ${l.area}`;
  return [
    { angle: "Payment plan", primary: `${what}, ${l.size}. ${l.plan}. ${l.status}.\nTap to see the floor plan and book a viewing on WhatsApp.`, headline: `${p} · ${l.plan}`, primary_ar: `${l.type === "Apartment" ? "شقة" : l.type} ${bedsLabel(l, true)} في ${l.area}، ${l.size}. ${l.plan}.\nاضغط وشوف التفاصيل واحجز معاينة على الواتساب.`, headline_ar: `${pa}` },
    { angle: "Location", primary: `Live in ${l.area}: ${l.highlights.toLowerCase()}.\n${what} from ${p}.`, headline: `${l.area} · ${l.size}`, primary_ar: `اسكن في ${l.area}: ${l.highlights}.\nبسعر يبدأ من ${pa}.`, headline_ar: `${l.area} · ${l.size}` },
    { angle: "Speed", primary: `Get matching units in ${l.area} on WhatsApp in seconds. Answer 5 quick questions, we send the best options + book your viewing.`, headline: "Find your home in 30 seconds", primary_ar: `اعرف أنسب الوحدات في ${l.area} على الواتساب في ثواني. جاوب على 5 أسئلة وإحنا نبعتلك أفضل الاختيارات.`, headline_ar: "لاقي بيتك في 30 ثانية" },
  ];
}

export const listingFacts = (a: Agency, l: Listing) =>
  `${bedsLabel(l)} ${l.type} · ${l.size} · ${l.area} (${l.project}) · ${price(a, l)} · Plan: ${l.plan} · Status: ${l.status} · Highlights: ${l.highlights} · Ref ${l.ref} · Agency fees: ${a.fees}`;

export { money };
