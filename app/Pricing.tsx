"use client";

import { useEffect, useState } from "react";
import { PLANS, REGIONS, WA_ALI, type Region } from "@/lib/offer";

const n = (x: number) => Math.round(x).toLocaleString("en-US");

function useRegion(): [Region, (r: Region) => void] {
  const [region, setRegion] = useState<Region>("eg");
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("region") as Region | null;
    if (q && q in REGIONS) { setRegion(q); return; }
    try { const s = localStorage.getItem("rla-region") as Region | null; if (s && s in REGIONS) setRegion(s); } catch { /* storage blocked */ }
  }, []);
  return [region, (r) => { setRegion(r); try { localStorage.setItem("rla-region", r); } catch { /* storage blocked */ } }];
}

function RegionPicker({ region, set }: { region: Region; set: (r: Region) => void }) {
  return (
    <div className="seg center" role="tablist" aria-label="Country">
      {(Object.keys(REGIONS) as Region[]).map((k) => (
        <button key={k} role="tab" aria-selected={region === k} className={region === k ? "on" : ""} onClick={() => set(k)}>{REGIONS[k].label}</button>
      ))}
    </div>
  );
}

export function Calculator() {
  const [region, set] = useRegion();
  const R = REGIONS[region];
  const [leads, setLeads] = useState(R.leads);
  const [commission, setCommission] = useState(R.commission);
  const [close, setClose] = useState(1);
  const [lift, setLift] = useState(25);
  useEffect(() => { setLeads(R.leads); setCommission(R.commission); }, [region]); // eslint-disable-line react-hooks/exhaustive-deps

  const deals = (leads * close) / 100;
  const extra = deals * (lift / 100);
  const year = extra * 12 * commission;
  const cost = R.plans[1] * 12 + R.setup;

  return (
    <div className="calc">
      <RegionPicker region={region} set={set} />
      <div className="calc-grid">
        <label>Leads per month (portals, ads, WhatsApp)<input type="number" min={0} value={leads} onChange={(e) => setLeads(+e.target.value || 0)} /></label>
        <label>Average commission per deal ({R.cur})<input type="number" min={0} value={commission} onChange={(e) => setCommission(+e.target.value || 0)} /></label>
        <label>Leads that become deals today (%)<input type="number" min={0} max={20} step={0.1} value={close} onChange={(e) => setClose(+e.target.value || 0)} /></label>
        <label>More deals from instant replies + follow-up: <b>+{lift}%</b><input type="range" min={5} max={60} value={lift} onChange={(e) => setLift(+e.target.value)} /></label>
      </div>
      <div className="calc-out">
        <div><small>Deals you close now</small><b>{+deals.toFixed(1)}/mo</b></div>
        <div><small>Extra commission a year</small><b>{n(year)} {R.cur}</b></div>
        <div><small>Growth plan, first year</small><b>{n(cost)} {R.cur}</b></div>
      </div>
      <p className="fine">Your numbers, your assumption: the slider is a guess, not a promise. The point is the ratio: one extra deal a year usually covers the whole plan. Agents also get back the hours they spend answering “price?” messages.</p>
    </div>
  );
}

export function Pricing() {
  const [region, set] = useRegion();
  const R = REGIONS[region];
  const msg = (plan: string) => `https://wa.me/${WA_ALI}?text=${encodeURIComponent(`Hi Ali, I'm interested in Realtor Autopilot (${plan}, ${R.label}). My agency is: `)}`;
  return (
    <>
      <RegionPicker region={region} set={set} />
      <div className="plans">
        {PLANS.map((p, i) => (
          <article key={p.name} className={`plan ${p.featured ? "featured" : ""}`}>
            {p.featured && <span className="ribbon">Most agencies pick this</span>}
            <h3>{p.name}</h3>
            <p className="pitch">{p.pitch}</p>
            <p className="price"><b>{n(R.plans[i])}</b> {R.cur}<small>/month</small></p>
            <p className="setup">+ {n(R.setup)} {R.cur} one-time setup{"adSpend" in p ? <><br />Ad spend paid to Meta by you, from {n(R.minAdSpend)} {R.cur}/mo</> : null}</p>
            <ul>{p.features.map((f) => <li key={f}>{f}</li>)}</ul>
            <a className={`btn ${p.featured ? "" : "ghost"}`} href={msg(p.name)} target="_blank" rel="noreferrer">Start with {p.name}</a>
          </article>
        ))}
      </div>
      <div className="founding">
        <b>Founding agencies (first 3 in each country):</b> setup fee waived and a 14-day pilot on your own leads. You pay the first month only if it has booked real viewings. In return: an honest testimonial.
      </div>
      <p className="fine center">Month-to-month, cancel with 30 days&apos; notice. Meta bills WhatsApp template fees to your own card at cost. You own the ad account, the Pixel and every lead. No cut of your commissions, ever.</p>
    </>
  );
}
