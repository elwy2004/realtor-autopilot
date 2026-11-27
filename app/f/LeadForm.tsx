"use client";

import { useState } from "react";
import { getAgency } from "@/lib/agencies";
import { encodeDemoLead, type Answers } from "@/lib/match";
import { t, type Lang } from "./i18n";
import { trackLead } from "./Pixel";

/** Name + WhatsApp + consent → /api/capture → WhatsApp hand-off (live) or the demo chat (sample agency). */
export default function LeadForm({ agencyId, answers, refId, source, lang }: { agencyId: string; answers: Partial<Answers>; refId?: string; source: string; lang: Lang }) {
  const a = getAgency(agencyId);
  const T = t(lang, a.currency === "EGP");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [consent, setConsent] = useState(false);
  const [hp, setHp] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [done, setDone] = useState<null | { phone: string }>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setErr("");
    try {
      const utm = Object.fromEntries(new URLSearchParams(window.location.search));
      const res = await fetch("/api/capture", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ agencyId, name, phone, consent, website: hp, answers, ref: refId, source, utm, ar: lang === "ar" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong");
      trackLead({ content_name: refId || "home finder", content_category: answers.intent || "buy" });
      setDone({ phone: data.phone });
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Something went wrong");
    } finally { setBusy(false); }
  }

  if (done) {
    const demo = `/demo?a=${a.id}&lead=${encodeDemoLead({ name, phone: "+" + done.phone, answers, ref: refId || "", source, ar: lang === "ar" })}`;
    const waText = lang === "ar" ? `${a.currency === "EGP" ? `أهلاً، أنا ${name}. عايز التفاصيل` : `السلام عليكم، معك ${name}. أبغى التفاصيل`}${refId ? ` بخصوص ${refId}` : ""} 🏠` : `Hi, I'm ${name}. Please send me the details${refId ? ` for ${refId}` : ""} 🏠`;
    return (
      <div className="lf done">
        <h3>{T.doneTitle}</h3>
        {a.whatsapp ? (
          <>
            <p>{T.doneLive}</p>
            <a className="fbtn wa" href={`https://wa.me/${a.whatsapp}?text=${encodeURIComponent(waText)}`}>{T.openWa}</a>
          </>
        ) : (
          <>
            <p>{T.doneDemo}</p>
            <a className="fbtn" href={demo}>{T.seeDemo}</a>
          </>
        )}
      </div>
    );
  }

  return (
    <form className="lf" onSubmit={submit}>
      <h3>{T.formTitle}</h3>
      <label>{T.name}<input required minLength={2} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" /></label>
      <label>{T.phone}<input required type="tel" inputMode="tel" dir="ltr" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder={a.currency === "EGP" ? "01X XXXX XXXX" : a.currency === "SAR" ? "05X XXX XXXX" : "05X XXX XXXX"} autoComplete="tel" /></label>
      <input className="hp" tabIndex={-1} autoComplete="off" value={hp} onChange={(e) => setHp(e.target.value)} name="website" aria-hidden />
      <label className="chk"><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} required /> <span>{T.consent(lang === "ar" ? a.nameAr : a.name)}</span></label>
      {err && <p className="ferr">{err}</p>}
      <button className="fbtn wa" disabled={busy}>{busy ? T.sending : T.send}</button>
      <p className="fnote">{T.privacy}</p>
    </form>
  );
}
