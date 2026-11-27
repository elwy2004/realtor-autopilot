// WhatsApp Cloud API senders (Meta Graph).
const GRAPH = "https://graph.facebook.com/v22.0";

async function post(payload: object) {
  const res = await fetch(`${GRAPH}/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({ messaging_product: "whatsapp", ...payload }),
  });
  if (!res.ok) throw new Error(`WhatsApp ${res.status}: ${await res.text()}`);
}

export const sendText = (to: string, body: string) => post({ to, type: "text", text: { body, preview_url: false } });

/** Business-initiated first message (needs a Meta-approved template). */
export const sendTemplate = (to: string, name: string, lang: string, params: string[]) =>
  post({
    to, type: "template",
    template: { name, language: { code: lang }, components: params.length ? [{ type: "body", parameters: params.map((text) => ({ type: "text", text })) }] : [] },
  });
