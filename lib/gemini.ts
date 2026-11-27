// Gemini free tier, with fallbacks: the big flash models often return 503
// ("high demand"), so try the next model instead of failing the customer.
const CHAIN = [
  process.env.GEMINI_MODEL,
  "gemini-3.6-flash",
  "gemini-3.5-flash-lite",
  "gemini-3.1-flash-lite",
].filter((m, i, a): m is string => !!m && a.indexOf(m) === i);

export class GeminiError extends Error {
  constructor(message: string, public status: number) { super(message); }
}

export async function gemini(body: object, timeoutMs = 20000): Promise<string> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new GeminiError("Missing GEMINI_API_KEY (free key: aistudio.google.com/apikey).", 500);
  let last = { status: 500, text: "" };
  for (const model of CHAIN) {
    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(timeoutMs),
      });
      if (res.ok) {
        const data = await res.json();
        return data?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text || "").join("") || "";
      }
      last = { status: res.status, text: await res.text() };
      if (res.status === 400 || res.status === 401 || res.status === 403) break; // bad key/request: no point retrying
    } catch {
      last = { status: 504, text: "timeout" };
    }
  }
  const msg = /API key not valid/i.test(last.text) ? "Invalid GEMINI_API_KEY."
    : last.status === 429 ? "Free-tier rate limit hit, try again in a few seconds."
    : "The AI is briefly busy, tap send again.";
  throw new GeminiError(msg, last.status);
}
