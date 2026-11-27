// Conversation memory for the live WhatsApp webhook.
// Uses Upstash Redis (REST) when UPSTASH_REDIS_REST_URL/TOKEN are set — needed on
// Vercel, where memory doesn't survive between requests. Falls back to an
// in-process Map for local testing.
import type { Msg, State } from "./brain";

export type Convo = { messages: Msg[]; state: State; updatedAt: number };

const mem = new Map<string, Convo>();
const URL_ = process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;
const TTL = 60 * 60 * 24 * 3; // forget a chat after 3 quiet days

async function redis(cmd: (string | number)[]) {
  const res = await fetch(URL_!, { method: "POST", headers: { Authorization: `Bearer ${TOKEN}` }, body: JSON.stringify(cmd) });
  if (!res.ok) throw new Error(`Upstash ${res.status}`);
  return (await res.json()).result;
}

export async function loadConvo(key: string): Promise<Convo | null> {
  if (!URL_ || !TOKEN) return mem.get(key) || null;
  const raw = await redis(["GET", `convo:${key}`]);
  return raw ? (JSON.parse(raw) as Convo) : null;
}

export async function saveConvo(key: string, c: Convo) {
  c.messages = c.messages.slice(-30);
  if (!URL_ || !TOKEN) { mem.set(key, c); return; }
  await redis(["SET", `convo:${key}`, JSON.stringify(c), "EX", TTL]);
}

/** Returns true the first time an id is seen (Meta retries webhooks). */
export async function firstSeen(id: string): Promise<boolean> {
  if (!URL_ || !TOKEN) { if (mem.has(`seen:${id}`)) return false; mem.set(`seen:${id}`, {} as Convo); return true; }
  return (await redis(["SET", `seen:${id}`, 1, "NX", "EX", 86400])) === "OK";
}

// ── Captured leads (funnel pages, Meta Lead Ads, /api/lead) ──
export type StoredLead = { at: number; agency: string; name: string; phone: string; source: string; ref?: string; answers?: unknown; utm?: Record<string, string> };
const memLeads: StoredLead[] = [];

export async function pushLead(l: StoredLead) {
  if (!URL_ || !TOKEN) { memLeads.unshift(l); memLeads.length = Math.min(memLeads.length, 500); return; }
  await redis(["LPUSH", `leads:${l.agency}`, JSON.stringify(l)]);
  await redis(["LTRIM", `leads:${l.agency}`, 0, 1999]);
}

export async function listLeads(agency: string, n = 100): Promise<StoredLead[]> {
  if (!URL_ || !TOKEN) return memLeads.filter((l) => l.agency === agency).slice(0, n);
  return ((await redis(["LRANGE", `leads:${agency}`, 0, n - 1])) as string[]).map((x) => JSON.parse(x));
}
