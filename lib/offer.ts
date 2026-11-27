// Prices for the sales page and offer sheet. Change them here only.
export type Region = "eg" | "sa" | "ae";

export const REGIONS: Record<Region, { label: string; cur: string; setup: number; plans: [number, number, number]; leads: number; commission: number; minAdSpend: number }> = {
  eg: { label: "Egypt", cur: "EGP", setup: 9000, plans: [4500, 8500, 18000], leads: 400, commission: 180000, minAdSpend: 20000 },
  sa: { label: "Saudi Arabia", cur: "SAR", setup: 2500, plans: [1200, 2200, 4500], leads: 250, commission: 25000, minAdSpend: 3000 },
  ae: { label: "UAE", cur: "AED", setup: 2500, plans: [1200, 2200, 4500], leads: 250, commission: 30000, minAdSpend: 3000 },
};

export const PLANS = [
  {
    name: "Starter",
    pitch: "Every lead answered in seconds",
    features: [
      "AI assistant on your WhatsApp (Arabic + English)",
      "Instant reply to portal, ad and form leads",
      "Qualifies: budget, area, size, cash / installments, timeline",
      "Sends matching listings from your inventory",
      "Hot leads pushed to the right agent (Telegram / Sheet / CRM)",
      "Up to 50 active listings",
    ],
  },
  {
    name: "Growth",
    pitch: "The full 4-step autopilot",
    featured: true,
    features: [
      "Everything in Starter",
      "Books viewings & video tours into each agent's schedule",
      "Day-before reminders, reschedules handled in chat",
      "Follow-up: 2 campaigns a month to leads who went quiet",
      "Home-finder quiz + a landing page for every listing, with your Meta Pixel",
      "Up to 200 listings, updated whenever you send them",
      "Monthly report: leads, reply time, viewings, follow-up wins",
    ],
  },
  {
    name: "Full Funnel",
    pitch: "We bring the buyers too",
    adSpend: true,
    features: [
      "Everything in Growth",
      "We run your Meta lead ads: setup, targeting, optimisation",
      "Fresh AI-written ads + creatives for your units every week",
      "Facebook / Instagram lead-ad leads on WhatsApp in seconds",
      "Area-based routing to agents, Instagram DMs, CRM sync",
      "Monthly report: cost per lead, per viewing, per deal",
    ],
  },
];

export const WA_ALI = "201121995229";
