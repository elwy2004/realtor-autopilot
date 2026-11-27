// Tells the agent about a qualified lead / booked viewing / handoff.
// Telegram is the easiest free "agent alert" channel; NOTIFY_WEBHOOK_URL can
// point at Make/Zapier/Apps Script to write a CRM / Google Sheet row, or at the
// agency's CRM (HubSpot, Zoho, Salesforce, Property Finder's CRM) webhook.
import { getAgency, money, type Agency } from "./agencies";
import type { BrainResult } from "./brain";

export function ticket(a: Agency, from: string, out: BrainResult, kind: string): string {
  const s = out.state;
  const l = s.lead;
  const head = kind === "viewing_confirmed" ? "📅 VIEWING BOOKED" : kind === "qualified" ? `${out.score.label === "hot" ? "🔥 HOT" : "🟡 WARM"} LEAD` : "🙋 NEEDS AN AGENT";
  const lines = [head, `${s.customer.name || "Lead"} · ${s.customer.phone || from} · for ${out.agent}`];
  const wants = [l.intent, l.bedrooms && `${l.bedrooms} bed`, l.type, l.areas && `in ${l.areas}`].filter(Boolean).join(" ");
  if (wants) lines.push(`Wants: ${wants}`);
  if (l.budget) lines.push(`Budget: ${money(a, l.budget)}${l.payment ? ` · ${l.payment}` : ""}${l.timeline_months !== null ? ` · ${l.timeline_months ? `${l.timeline_months} mo` : "ASAP"}` : ""}`);
  if (s.shortlist.length) lines.push(`Sent: ${s.shortlist.map((id) => a.listings.find((x) => x.id === id)?.ref).join(", ")}`);
  if (kind === "viewing_confirmed") {
    const v = s.viewing;
    lines.push(`${v.mode === "video" ? "🎥 Video tour" : "📍 Viewing"}: ${a.listings.find((x) => x.id === v.listing_id)?.ref} · ${v.date} ${v.time}`);
  }
  if (kind === "handoff") lines.push(`Reason: ${s.handoff}`);
  lines.push(`Score ${out.score.points}/12 · chat: wa.me/${from.replace(/\D/g, "")}`);
  return lines.join("\n");
}

export async function notify(text: string, payload: unknown) {
  const jobs: Promise<unknown>[] = [];
  const { TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID, NOTIFY_WEBHOOK_URL } = process.env;
  if (TELEGRAM_BOT_TOKEN && TELEGRAM_CHAT_ID) {
    jobs.push(fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: TELEGRAM_CHAT_ID, text }),
    }));
  }
  if (NOTIFY_WEBHOOK_URL) {
    jobs.push(fetch(NOTIFY_WEBHOOK_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text, ...(payload as object) }) }));
  }
  await Promise.allSettled(jobs);
}

export const agency = () => getAgency(process.env.AGENCY_ID);
