"use client";

import { useState } from "react";
import { getAgency, bedsLabel, price } from "@/lib/agencies";
import { AR_TYPE, matchListings } from "@/lib/match";
import { t, type Lang } from "./i18n";
import LeadForm from "./LeadForm";

export default function ListingView({ agencyId, refId }: { agencyId: string; refId: string }) {
  const a = getAgency(agencyId);
  const l = a.listings.find((x) => x.ref === refId)!;
  const eg = a.currency === "EGP";
  const [lang, setLang] = useState<Lang>(a.currency === "AED" ? "en" : "ar");
  const T = t(lang, eg);
  const ar = lang === "ar";
  const similar = matchListings(a, { intent: l.intent === "rent" ? "rent" : "buy", area: l.area, beds: l.beds, budget: l.price * 1.3 }, 4).filter((x) => x.id !== l.id).slice(0, 3);
  const answers = { intent: l.intent === "rent" ? "rent" as const : "buy" as const, area: l.area, beds: l.beds, budget: 0 };

  return (
    <div className="funnel" dir={T.dir}>
      {a.sample && <div className="sample">{T.sample}</div>}
      <header className="fhead">
        <span className="flogo">{a.avatar} {ar ? a.nameAr : a.name}</span>
        <button className="flang" onClick={() => setLang(ar ? "en" : "ar")}>{ar ? "English" : "عربي"}</button>
      </header>
      <main className="fmain wide">
        <div className="hero-img" data-type={l.type}>
          <span className="tagpill">{l.intent === "rent" ? T.rent : T.buy}{l.hot ? " · 🔥" : ""}</span>
          <div><small>{l.project}</small><h1>{ar ? `${AR_TYPE[l.type] || l.type} ${bedsLabel(l, true)}` : `${bedsLabel(l)} ${l.type}`} · {l.area}</h1></div>
        </div>
        <p className="lprice" dir="ltr">{price(a, l, ar)}</p>
        <div className="facts">
          <div><small>{T.details.size}</small><b>{l.size}</b></div>
          <div><small>{T.details.plan}</small><b>{l.plan}</b></div>
          <div><small>{T.details.status}</small><b>{l.status}</b></div>
          <div><small>{T.details.ref}</small><b>{l.ref}</b></div>
        </div>
        <p className="hl">✓ {l.highlights}</p>
        <LeadForm agencyId={a.id} answers={answers} refId={l.ref} source="Listing page" lang={lang} />
        {similar.length > 0 && (
          <>
            <h2 className="simh">{T.similar}</h2>
            <div className="mcards">
              {similar.map((x) => (
                <a key={x.id} className="mcard" href={`/l/${a.id}/${x.ref}`}>
                  <div className="mimg" data-type={x.type}><span>{x.area}</span></div>
                  <div className="mbody"><b>{bedsLabel(x, ar)} · {ar ? AR_TYPE[x.type] || x.type : x.type} · {x.size}</b><small dir="ltr">{price(a, x, ar)} · {x.plan}</small></div>
                </a>
              ))}
            </div>
          </>
        )}
        <a className="quizlink" href={`/find/${a.id}?lang=${lang}`}>{T.notQuite}</a>
      </main>
    </div>
  );
}
