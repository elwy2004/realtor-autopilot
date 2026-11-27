// Live WhatsApp Business (Meta Cloud API) webhook.
// Setup per client: README.md → "Going live".
import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import { think, EMPTY_STATE } from "@/lib/brain";
import { loadConvo, saveConvo, firstSeen } from "@/lib/store";
import { agency, notify, ticket } from "@/lib/notify";
import { sendText } from "@/lib/wa";

export const runtime = "nodejs";
export const maxDuration = 60;

// Meta's one-time verification handshake.
export async function GET(req: NextRequest) {
  const p = req.nextUrl.searchParams;
  if (p.get("hub.mode") === "subscribe" && p.get("hub.verify_token") === process.env.WHATSAPP_VERIFY_TOKEN) {
    return new NextResponse(p.get("hub.challenge") || "", { status: 200 });
  }
  return new NextResponse("Forbidden", { status: 403 });
}

export async function POST(req: NextRequest) {
  const raw = await req.text();
  const secret = process.env.WHATSAPP_APP_SECRET;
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

  for (const entry of body?.entry || []) for (const change of entry?.changes || []) {
    for (const m of change?.value?.messages || []) {
      if (!(await firstSeen(m.id))) continue;
      const from: string = m.from;
      const text: string = m.type === "text" ? m.text?.body
        : m.type === "button" ? m.button?.text
        : m.type === "interactive" ? (m.interactive?.button_reply?.title || m.interactive?.list_reply?.title)
        : m.type === "location" ? `My location: ${m.location?.address || ""} (${m.location?.latitude}, ${m.location?.longitude})`
        : "";
      if (!text) { await sendText(from, "🙏 I can read text messages only. Please type your question and an agent will see it too."); continue; }

      const convo = (await loadConvo(from)) || { messages: [{ role: "assistant" as const, content: a.greeting }], state: EMPTY_STATE, updatedAt: 0 };
      convo.messages.push({ role: "user", content: text });
      if (!convo.state.customer.phone) convo.state.customer.phone = "+" + from;
      try {
        const out = await think(a, convo.messages, convo.state);
        convo.messages.push({ role: "assistant", content: out.reply });
        convo.state = out.state;
        convo.updatedAt = Date.now();
        await saveConvo(from, convo);
        await sendText(from, out.reply);
        for (const ev of out.events) await notify(ticket(a, from, out, ev), { event: ev, from, state: out.state, score: out.score, agent: out.agent });
      } catch {
        await sendText(from, "🙏 Sorry, one moment, an agent will reply shortly.");
        await notify(`⚠️ Assistant error, please reply manually to wa.me/${from}: "${text}"`, { event: "error", from });
      }
    }
  }
  return NextResponse.json({ ok: true });
}
