"use client";

import { useEffect, useState } from "react";
import { getAgency, bedsLabel } from "@/lib/agencies";
import { AR_TYPE, budgetOptions, matchListings, type Answers } from "@/lib/match";
import { t, type Lang } from "./i18n";
import LeadForm from "./LeadForm";

type Opt = { label: string; v: () => Partial<Answers> };

export default function Quiz({ agencyId }: { agencyId: string }) {
  const a = getAgency(agencyId);
  const eg = a.currency === "EGP";
  const [lang, setLang] = useState<Lang>(a.currency === "AED" ? "en" : "ar");
  const [ans, setAns] = useState<Partial<Answers>>({});
  const [i, setI] = useState(0);
  const T = t(lang, eg);

  useEffect(() => {
    const l = new URLSearchParams(window.location.search).get("lang");
    if (l === "en" || l === "ar") setLang(l);
  }, []);

  const steps: { key: keyof typeof T.q; opts: Opt[] }[] = [
    { key: "intent", opts: [{ label: `🏠 ${T.buy}`, v: () => ({ intent: "buy" }) }, { label: `🔑 ${T.rent}`, v: () => ({ intent: "rent", payment: "" }) }] },
    { key: "area", opts: [...a.areas.filter((ar) => a.listings.some((l) => l.area === ar && l.intent === (ans.intent === "rent" ? "rent" : "sale"))).map((ar) => ({ label: ar, v: () => ({ area: ar }) })), { label: T.anyArea, v: () => ({ area: "" }) }] },
    { key: "beds", opts: [{ label: T.studio + " / 1", v: () => ({ beds: 1 }) }, { label: "2", v: () => ({ beds: 2 }) }, { label: "3", v: () => ({ beds: 3 }) }, { label: "4+", v: () => ({ beds: 4 }) }, { label: T.any, v: () => ({ beds: null }) }] },
    { key: "budget", opts: budgetOptions(a, ans.intent === "rent" ? "rent" : "buy").map((b) => ({ label: b.label, v: () => ({ budget: b.value }) })) },
    ...(ans.intent === "rent" ? [] : [{ key: "payment" as const, opts: [{ label: T.installments, v: () => ({ payment: "installments" as const }) }, { label: T.cash, v: () => ({ payment: "cash" as const }) }, ...(eg ? [] : [{ label: T.mortgage, v: () => ({ payment: "mortgage" as const }) }])] }]),
    { key: "timeline", opts: [{ label: T.asap, v: () => ({ timeline: 0 }) }, { label: T.m3, v: () => ({ timeline: 3 }) }, { label: T.m6, v: () => ({ timeline: 6 }) }, { label: T.m12, v: () => ({ timeline: 12 }) }] },
  ];

  const finished = i >= steps.length;
  const matches = finished ? matchListings(a, ans) : [];
  const step = steps[Math.min(i, steps.length - 1)];

  return (
    <div className="funnel" dir={T.dir}>
      {a.sample && <div className="sample">{T.sample}</div>}
      <header className="fhead">
        <span className="flogo">{a.avatar} {lang === "ar" ? a.nameAr : a.name}</span>
        <button className="flang" onClick={() => setLang(lang === "ar" ? "en" : "ar")}>{lang === "ar" ? "English" : "عربي"}</button>
      </header>
      <main className="fmain">
        {!finished ? (
          <>
            {i === 0 && <><h1>{T.finderTitle}</h1><p className="fsub">{T.finderSub}</p></>}
            <div className="prog"><i style={{ width: `${(i / steps.length) * 100}%` }} /></div>
            <h2>{T.q[step.key]}</h2>
            <div className="opts">
              {step.opts.map((o) => (
                <button key={o.label} onClick={() => { setAns((s) => ({ ...s, ...o.v() })); setI(i + 1); }}>{o.label}</button>
              ))}
            </div>
            {i > 0 && <button className="fback" onClick={() => setI(i - 1)}>← {T.back}</button>}
          </>
        ) : (
          <>
            <h2>{T.found(matches.length)}</h2>
            <div className="mcards">
              {matches.map((l) => (
                <article key={l.id} className="mcard">
                  <div className="mimg" data-type={l.type}><span>{l.area}</span></div>
                  <div className="mbody">
                    <b>{bedsLabel(l, lang === "ar")} · {lang === "ar" ? AR_TYPE[l.type] || l.type : l.type} · {l.size}</b>
                    <small>{l.project} · {l.status}</small>
                    <span className="lock">🔒 {T.priceLocked}</span>
                  </div>
                </article>
              ))}
            </div>
            <LeadForm agencyId={a.id} answers={ans} refId={matches[0]?.ref} source="Quiz funnel" lang={lang} />
            <button className="fback" onClick={() => setI(steps.length - 1)}>← {T.back}</button>
          </>
        )}
      </main>
    </div>
  );
}
