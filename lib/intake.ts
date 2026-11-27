// One door for every generated lead: quiz funnel, listing pages, Meta Lead Ads
// (native webhook) and Make/Zapier (/api/lead). It stores the lead, alerts the
// agent, and seeds the WhatsApp conversation so the bot already knows what they want.
import { money, type Agency } from "./agencies";
import { opener, stateFromAnswers, type Answers } from "./match";
import { loadConvo, saveConvo, pushLead } from "./store";
import { notify } from "./notify";
import { sendTemplate } from "./wa";

export type IncomingLead = {
  name: string;
  phone: string;           // digits incl. country code
  source: string;          // "Quiz funnel", "Listing page", "Facebook lead ad", …
  ref?: string;            // listing ref or id they came from
  answers?: Partial<Answers>;
  message?: string;
  utm?: Record<string, string>;
};

export type IntakeResult = { opener: string; whatsappSent: boolean };

const live = (a: Agency) => !!process.env.WHATSAPP_TOKEN && process.env.AGENCY_ID === a.id;

export async function intake(a: Agency, l: IncomingLead, arabic = false): Promise<IntakeResult> {
  const state = stateFromAnswers(a, l.answers || {}, l.name, "+" + l.phone, l.ref);
  if (l.message) state.lead.notes = l.message.slice(0, 300);
  const text = opener(a, state, arabic, l.source);

  await pushLead({ at: Date.now(), agency: a.id, name: l.name, phone: l.phone, source: l.source, ref: l.ref, answers: l.answers, utm: l.utm });

  // Seed the chat: when they message (click-to-WhatsApp) or answer the template,
  // the bot continues from here with their answers and matches already known.
  let whatsappSent = false;
  if (live(a)) {
    const convo = (await loadConvo(l.phone)) || { messages: [], state, updatedAt: 0 };
    convo.state = { ...state, viewing: convo.state.viewing };
    convo.messages.push({ role: "assistant", content: text });
    convo.updatedAt = Date.now();
    await saveConvo(l.phone, convo);
    // Business-initiated messages must be an approved template (24h rule).
    const first = l.name.split(" ")[0] || "there";
    const about = l.ref || (l.answers?.area ? `homes in ${l.answers.area}` : "your home search");
    try {
      await sendTemplate(l.phone, process.env.WHATSAPP_LEAD_TEMPLATE || "new_lead_opener", process.env.WHATSAPP_LEAD_TEMPLATE_LANG || "en", [first, about]);
      whatsappSent = true;
    } catch (e) {
      await notify(`⚠️ Couldn't WhatsApp new lead ${l.name} (+${l.phone}): ${e instanceof Error ? e.message : e}`, { event: "lead_error", phone: l.phone });
    }
  }

  const q = l.answers || {};
  const wants = [q.intent, q.beds !== null && q.beds !== undefined ? (q.beds ? `${q.beds}BR` : "studio") : "", q.area && `in ${q.area}`].filter(Boolean).join(" ");
  await notify(
    [`🆕 NEW LEAD · ${l.source}`, `${l.name} · +${l.phone}`, wants && `Wants: ${wants}`, q.budget ? `Budget: up to ${money(a, q.budget)}${q.payment ? ` · ${q.payment}` : ""}` : "", l.ref && `Unit: ${l.ref}`, l.utm?.utm_campaign && `Campaign: ${l.utm.utm_campaign}`, whatsappSent ? "✅ Assistant messaged them on WhatsApp" : ""].filter(Boolean).join("\n"),
    { event: "new_lead", ...l, state },
  );
  return { opener: text, whatsappSent };
}
