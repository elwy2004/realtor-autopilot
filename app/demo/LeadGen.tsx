"use client";

import { useEffect, useRef, useState } from "react";
import { bedsLabel, price, type Agency, type Listing } from "@/lib/agencies";
import type { AdPlan, AdVariant } from "@/lib/ads";

type Lang = "en" | "ar";

/** Step 0: where the leads come from. Funnels + AI ad generator. */
export default function LeadGen({ a }: { a: Agency }) {
  const sale = a.listings.filter((l) => l.intent === "sale");
  const [lid, setLid] = useState((sale.find((l) => l.hot) || sale[0]).id);
  const [lang, setLang] = useState<Lang>(a.currency === "AED" ? "en" : "ar");
  const [busy, setBusy] = useState(false);
  const [out, setOut] = useState<null | { variants: AdVariant[]; plan: AdPlan; ai: boolean }>(null);
  const l = a.listings.find((x) => x.id === lid)!;
  const hot = sale.find((x) => x.hot) || sale[0];
  const cpl = ({ EGP: "EGP 95", AED: "AED 42", SAR: "SAR 38" } as Record<string, string>)[a.currency];

  useEffect(() => { setOut(null); setLid((sale.find((x) => x.hot) || sale[0]).id); }, [a.id]); // eslint-disable-line react-hooks/exhaustive-deps

  async function write() {
    setBusy(true);
    try {
      const res = await fetch("/api/ads", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ agencyId: a.id, listingId: lid }) });
      setOut(await res.json());
    } finally { setBusy(false); }
  }

  return (
    <div className="pane">
      <div className="kpis">
        <div><small>Leads from funnels (mo)</small><b>146</b></div>
        <div><small>Cost per lead</small><b>{cpl}</b></div>
        <div><small>Quiz completion</small><b>41%</b></div>
        <div><small>Lead → viewing</small><b>14%</b></div>
      </div>
      <div className="hint">👇 Be the buyer: open the home-finder quiz, answer 5 questions and leave a test number. You&apos;ll land back here with the lead already in the WhatsApp chat, qualified and matched.</div>
      <div className="funnels">
        <a href={`/find/${a.id}`}><b>🧭 Home-finder quiz →</b><small>5 taps, matching units, number captured. The destination for every ad.</small></a>
        <a href={`/l/${a.id}/${hot.ref}`}><b>🏠 Listing landing page →</b><small>One page per unit ({hot.ref}), lead form + similar homes. Built from your listings automatically.</small></a>
        <a href="#adgen"><b>📣 Meta lead ads → WhatsApp</b><small>Instant-form leads hit the assistant in seconds via the native webhook. No Make/Zapier.</small></a>
      </div>

      <div className="adgen" id="adgen">
        <h4 className="sub" style={{ marginTop: 0 }}>AI ad generator: 3 ready-to-run Meta ads for any unit</h4>
        <div className="row">
          <select value={lid} onChange={(e) => { setLid(e.target.value); setOut(null); }}>
            {sale.map((x) => <option key={x.id} value={x.id}>{x.ref} · {bedsLabel(x)} {x.type} · {x.area} · {price(a, x)}</option>)}
          </select>
          <div className="seg small">
            <button className={lang === "en" ? "on" : ""} onClick={() => setLang("en")}>English</button>
            <button className={lang === "ar" ? "on" : ""} onClick={() => setLang("ar")}>عربي</button>
          </div>
          <button className="btn" onClick={write} disabled={busy}>{busy ? "Writing…" : out ? "Rewrite" : "Write 3 ads with AI"}</button>
        </div>

        {out && (
          <>
            <div className="ads">
              {out.variants.map((v, i) => <Ad key={i + lang + lid} a={a} l={l} v={v} lang={lang} idx={i} />)}
            </div>
            <div className="plan-box">
              <div>
                <h5>Targeting (housing-safe)</h5>
                {out.plan.audiences.map((au) => <p key={au.name}><b>{au.name}:</b> {au.locations} · {au.age}<br /><em>{au.notes}</em></p>)}
                <em>{out.plan.compliance}</em>
              </div>
              <div>
                <h5>Campaign</h5>
                <p><b>Objective:</b> {out.plan.objective}</p>
                <p><b>Budget:</b> {out.plan.budget}</p>
                <p><b>Destination (tracked):</b><br /><code>{out.plan.destination}</code></p>
                <em>{out.ai ? "Copy written by AI from this unit's facts only." : "AI busy: showing the template copy."} Ad spend is paid by the agency to Meta directly.</em>
              </div>
            </div>
          </>
        )}
      </div>
      <p className="fine">KPI tiles are illustrative. Real numbers depend on the market, the offer and the ad budget; the monthly report shows the agency&apos;s actual cost per lead and lead → viewing rate.</p>
    </div>
  );
}

function Ad({ a, l, v, lang, idx }: { a: Agency; l: Listing; v: AdVariant; lang: Lang; idx: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const ar = lang === "ar";
  const text = ar ? v.primary_ar : v.primary;
  const head = ar ? v.headline_ar : v.headline;
  const [copied, setCopied] = useState(false);

  useEffect(() => { if (ref.current) drawCreative(ref.current, a, l, ar, idx); }, [a, l, ar, idx]);

  function download() {
    const url = ref.current?.toDataURL("image/png");
    if (!url) return;
    const link = document.createElement("a");
    link.href = url; link.download = `${l.ref}-ad-${idx + 1}-${lang}.png`; link.click();
  }
  async function copy() {
    try { await navigator.clipboard.writeText(`${text}\n\nHeadline: ${head}`); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch { /* clipboard blocked */ }
  }

  return (
    <article className="fbpost">
      <div className="ph"><i>{a.avatar}</i><div><b>{ar ? a.nameAr : a.name}</b><small>Sponsored · {v.angle}</small></div></div>
      <p className="pt" dir="auto">{text}</p>
      <canvas ref={ref} width={1080} height={1080} />
      <div className="pf"><b dir="auto">{head}</b><span>{ar ? "إرسال رسالة" : "Learn more"}</span></div>
      <div className="acts"><button onClick={copy}>{copied ? "Copied ✓" : "Copy text"}</button><button onClick={download}>Download image</button></div>
    </article>
  );
}

const PALETTE: Record<string, [string, string]> = { Villa: ["#b8873b", "#2a1d0d"], "Standalone villa": ["#b8873b", "#2a1d0d"], Townhouse: ["#b8873b", "#2a1d0d"], Chalet: ["#3d8fb3", "#0b2a3a"], Studio: ["#6b5aa6", "#17132e"] };

/** 1080×1080 feed creative drawn from the listing data (agencies swap in real photos later). */
async function drawCreative(c: HTMLCanvasElement, a: Agency, l: Listing, ar: boolean, idx: number) {
  const ctx = c.getContext("2d")!;
  const root = getComputedStyle(document.documentElement);
  const disp = root.getPropertyValue("--f-display").trim() || "Georgia, serif";
  const body = root.getPropertyValue(ar ? "--f-ar" : "--f-body").trim() || "sans-serif";
  try { await Promise.all([document.fonts.load(`700 80px ${disp}`), document.fonts.load(`600 40px ${body}`)]); } catch { /* use fallback */ }
  const [c1, c2] = PALETTE[l.type] || ["#127562", "#0b1f1c"];
  const W = 1080;
  const g = ctx.createLinearGradient(0, 0, W * 0.6, W);
  g.addColorStop(0, c1); g.addColorStop(1, c2);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, W);
  // façade grid
  ctx.globalAlpha = 0.1; ctx.fillStyle = "#fff";
  for (let x = 0; x < W; x += 54) ctx.fillRect(x, 420, 3, W);
  for (let y = 420; y < W; y += 62) ctx.fillRect(0, y, W, 3);
  ctx.globalAlpha = 1;
  const fade = ctx.createLinearGradient(0, 380, 0, 760); fade.addColorStop(0, c2 + "00"); fade.addColorStop(1, c2 + "ee");
  ctx.fillStyle = fade; ctx.fillRect(0, 380, W, 700);

  const pad = 84;
  ctx.direction = ar ? "rtl" : "ltr";
  ctx.textAlign = ar ? "right" : "left";
  const X = ar ? W - pad : pad;
  ctx.fillStyle = "rgba(255,255,255,.85)"; ctx.font = `600 34px ${body}`;
  ctx.fillText(ar ? a.nameAr : a.name, X, pad + 20);

  const typeAr: Record<string, string> = { Apartment: "شقة", Villa: "فيلا", "Standalone villa": "فيلا مستقلة", Townhouse: "تاون هاوس", Chalet: "شاليه", Studio: "استوديو" };
  const title = ar ? `${typeAr[l.type] || l.type} ${l.beds ? bedsLabel(l, true) : ""}` : `${bedsLabel(l)} ${l.type}`;
  ctx.fillStyle = "#fff"; ctx.font = `700 104px ${ar ? body : disp}`;
  ctx.fillText(title.trim(), X, 330);
  ctx.font = `600 58px ${body}`; ctx.fillStyle = "rgba(255,255,255,.9)";
  ctx.fillText(`${l.area} · ${l.size}`, X, 420);

  // price badge
  const priceText = price(a, l, ar);
  ctx.font = `700 64px ${ar ? body : disp}`;
  const pw = ctx.measureText(priceText).width + 72;
  const bx = ar ? W - pad - pw : pad;
  ctx.fillStyle = "#f3d28b"; roundRect(ctx, bx, 560, pw, 112, 56); ctx.fill();
  ctx.fillStyle = "#1a1408"; ctx.textAlign = "center"; ctx.fillText(priceText, bx + pw / 2, 638);
  ctx.textAlign = ar ? "right" : "left";

  const lines = [l.plan, l.status];
  if (idx === 2) lines[0] = ar ? "اعرف أنسب الوحدات على الواتساب في ثواني" : "Get matches on WhatsApp in seconds";
  ctx.font = `600 46px ${body}`; ctx.fillStyle = "#fff";
  let y = 760;
  for (const t of lines) y = wrap(ctx, t, X, y, W - pad * 2, 54) + 70;

  ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.fillRect(0, W - 110, W, 110);
  ctx.fillStyle = "#fff"; ctx.font = `600 36px ${body}`;
  ctx.fillText(ar ? `${l.ref} · اضغط للتفاصيل على الواتساب` : `Ref ${l.ref} · Tap for details on WhatsApp`, X, W - 44);
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

function wrap(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, max: number, lh: number): number {
  const words = text.split(" "); let line = ""; let yy = y;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > max && line) { ctx.fillText(line, x, yy); line = w; yy += lh; } else line = test;
  }
  ctx.fillText(line, x, yy);
  return yy;
}
