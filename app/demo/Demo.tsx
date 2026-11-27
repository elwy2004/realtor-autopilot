"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AGENCIES, getAgency, money, agentFor, bedsLabel, type Agency, type Lead } from "@/lib/agencies";
import { EMPTY_STATE, scoreLead, type State, type Score } from "@/lib/brain";
import { WA_ALI } from "@/lib/offer";
import { decodeDemoLead, opener, stateFromAnswers, type DemoLead } from "@/lib/match";
import LeadGen from "./LeadGen";

type ChatMsg = { role: "user" | "assistant"; content: string; kind?: "divider" | "reminder" | "followup" };
type VStatus = "booked" | "reminded" | "confirmed" | "reschedule";
type ViewingRow = { id: number; client: string; ref: string; area: string; date: string; time: string; mode: string; agent: string; status: VStatus; live: boolean };
type Tab = "leadgen" | "leads" | "viewings" | "followup";

const STEPS: { n: number; title: string; sub: string; tab: Tab }[] = [
  { n: 0, title: "Brings the leads", sub: "Home-finder quiz, listing pages and AI-written Meta ads", tab: "leadgen" },
  { n: 1, title: "Replies in seconds", sub: "Portal, ad and WhatsApp leads answered 24/7, Arabic or English", tab: "leads" },
  { n: 2, title: "Qualifies & matches", sub: "Budget, area, timeline → the right units from your listings", tab: "leads" },
  { n: 3, title: "Books the viewing", sub: "Right agent, right slot, reminder the day before", tab: "viewings" },
  { n: 4, title: "Follows up", sub: "Personal messages to leads who went quiet", tab: "followup" },
];

const rtl = (t: string) => /[؀-ۿ]/.test(t);
const first = (n: string) => n.split(" ")[0] || n;
/** WhatsApp-style *bold* → <b>, like the real app renders it. */
const wa = (t: string) => t.split(/(\*[^*\n]+\*)/g).map((p, i) => (p.length > 2 && p.startsWith("*") && p.endsWith("*") ? <b key={i}>{p.slice(1, -1)}</b> : p));
const LABEL: Record<Score["label"], string> = { hot: "🔥 Hot", warm: "🟡 Warm", cold: "❄️ Cold" };

function wantsOf(a: Agency, s: State, ar: boolean): string {
  const l = s.lead;
  if (!l.intent && !l.areas && !l.bedrooms) return "";
  const beds = l.bedrooms ? (ar ? `${l.bedrooms} غرف` : `${l.bedrooms}-bed`) : "";
  const type = l.type || (ar ? "وحدة" : "home");
  const area = l.areas ? (ar ? ` في ${l.areas}` : ` in ${l.areas}`) : "";
  const rent = l.intent === "rent" ? (ar ? " للإيجار" : " to rent") : "";
  return ar ? `${type} ${beds}${area}${rent}`.replace(/\s+/g, " ").trim() : `a ${[beds, type.toLowerCase()].filter(Boolean).join(" ")}${area}${rent}`;
}

function seedViewings(a: Agency): ViewingRow[] {
  return a.leads.filter((l) => l.stage === "viewing").map((l, i) => {
    const x = a.listings.find((y) => y.intent === (l.budget < 300_000 ? "rent" : "sale") && l.wants.toLowerCase().includes(y.area.toLowerCase().split(" ")[0].toLowerCase())) || a.listings[1];
    return { id: i + 1, client: l.name, ref: x.ref, area: x.area, date: "Tomorrow", time: "12:00", mode: "in-person", agent: agentFor(a, x.area).name, status: "reminded", live: false };
  });
}

export default function Demo() {
  const [aid, setAid] = useState(AGENCIES.find((x) => !x.hidden)!.id);
  const a = getAgency(aid);

  const intro = (ag: Agency): ChatMsg[] => [
    { role: "assistant", kind: "divider", content: `New lead · ${ag.currency === "EGP" ? "Facebook ad" : ag.currency === "SAR" ? "Snapchat ad" : "Property Finder"} · 02:14 am` },
    { role: "assistant", content: ag.greeting },
    { role: "assistant", kind: "divider", content: "⚡ replied in 4 seconds" },
  ];

  const [msgs, setMsgs] = useState<ChatMsg[]>(() => intro(a));
  const [state, setState] = useState<State>(EMPTY_STATE);
  const [agentName, setAgentName] = useState("");
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [viewings, setViewings] = useState<ViewingRow[]>(() => seedViewings(a));
  const [handoffs, setHandoffs] = useState<string[]>([]);
  const [tab, setTab] = useState<Tab>("leadgen");
  const [step, setStep] = useState(0);
  const [flash, setFlash] = useState(0);

  const bodyRef = useRef<HTMLDivElement>(null);
  const nextId = useRef(100);
  const pending = useRef<null | { aid: string; lead: DemoLead }>(null);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const id = q.get("a");
    const lead = q.get("lead") ? decodeDemoLead(q.get("lead")!) : null;
    if (id && AGENCIES.some((x) => x.id === id)) {
      if (lead) pending.current = { aid: id, lead };
      setAid(id);
    }
  }, []);

  useEffect(() => {
    const p = pending.current;
    if (p && p.aid === aid) {
      // Arrived from the funnel: the lead is already qualified and matched.
      pending.current = null;
      const s = stateFromAnswers(a, p.lead.answers, p.lead.name, p.lead.phone, p.lead.ref);
      const hi = p.lead.ar ? `${a.currency === "EGP" ? `أهلاً، أنا ${p.lead.name}. عايز التفاصيل` : `السلام عليكم، معك ${p.lead.name}. أبغى التفاصيل`}${p.lead.ref ? ` بخصوص ${p.lead.ref}` : ""} 🏠` : `Hi, I'm ${p.lead.name}. Please send me the details${p.lead.ref ? ` for ${p.lead.ref}` : ""} 🏠`;
      setMsgs([
        { role: "assistant", kind: "divider", content: `New lead · ${p.lead.source} · just now` },
        { role: "user", content: hi },
        { role: "assistant", content: opener(a, s, p.lead.ar, p.lead.source) },
        { role: "assistant", kind: "divider", content: "⚡ replied in 3 seconds, already qualified" },
      ]);
      setState(s);
      setAgentName("");
      setViewings(seedViewings(a));
      setHandoffs([]);
      setError("");
      setTab("leads"); setStep(1); setFlash((f) => f + 1);
      window.history.replaceState(null, "", `/demo?a=${aid}`);
      return;
    }
    setMsgs(intro(a));
    setState(EMPTY_STATE);
    setAgentName("");
    setViewings(seedViewings(a));
    setHandoffs([]);
    setError("");
    setTab("leadgen"); setStep(0);
  }, [aid]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight, behavior: "smooth" });
  }, [msgs, loading]);

  const ar = msgs.some((m) => m.role === "user" && rtl(m.content));
  const gulf = a.currency !== "EGP";
  const started = msgs.some((m) => m.role === "user");

  function go(n: number) {
    setStep(n);
    setTab(STEPS.find((s) => s.n === n)!.tab);
  }

  async function send(text: string) {
    const t = text.trim();
    if (!t || loading) return;
    setInput("");
    setError("");
    const next: ChatMsg[] = [...msgs, { role: "user", content: t }];
    setMsgs(next);
    setLoading(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          agencyId: aid,
          state,
          messages: next.filter((m) => m.kind !== "divider").map(({ role, content }) => ({ role, content })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Request failed");
      setMsgs((m) => [...m, { role: "assistant", content: data.reply }]);
      const s: State = data.state;
      const events: string[] = data.events || [];
      setAgentName(data.agent || "");
      if (events.includes("qualified") || (s.shortlist.length && !state.shortlist.length)) { setTab("leads"); setStep(2); setFlash((f) => f + 1); }
      if (events.includes("viewing_confirmed")) {
        const l = a.listings.find((x) => x.id === s.viewing.listing_id)!;
        const v: ViewingRow = { id: nextId.current++, client: s.customer.name || "WhatsApp lead", ref: l.ref, area: l.area, date: s.viewing.date, time: s.viewing.time, mode: s.viewing.mode, agent: data.agent, status: "booked", live: true };
        setViewings((vs) => [v, ...vs.filter((x) => !(x.live && x.status === "reschedule"))]);
        setTab("viewings"); setStep(3); setFlash((f) => f + 1);
      }
      if (events.includes("handoff")) setHandoffs((h) => [s.handoff, ...h]);
      setState(s);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  function remind(v: ViewingRow) {
    setViewings((vs) => vs.map((x) => (x.id === v.id ? { ...x, status: "reminded" } : x)));
    if (!v.live) return;
    const name = first(state.customer.name || v.client);
    setMsgs((m) => [
      ...m,
      { role: "assistant", kind: "divider", content: ar ? "قبلها بيوم ⏱" : "The day before ⏱" },
      {
        role: "assistant", kind: "reminder",
        content: ar
          ? `أهلاً ${name} 👋 تذكير بمعادك بكرة: ${v.mode === "video" ? "جولة فيديو" : "معاينة"} ${v.ref} (${v.area}) الساعة ${v.time} مع ${v.agent}. ${gulf ? "تأكد الموعد؟" : "تأكد الميعاد؟"}`
          : `Hi ${name} 👋 reminder for tomorrow: ${v.mode === "video" ? "video tour" : "viewing"} of ${v.ref} (${v.area}) at ${v.time} with ${v.agent}. Still good for you?`,
      },
    ]);
  }

  function answerReminder(ok: boolean) {
    setMsgs((m) => [...m.map((x) => (x.kind === "reminder" ? { ...x, kind: undefined } : x)), { role: "user", content: ok ? (ar ? (gulf ? "✅ تمام، أكيد" : "✅ تمام، مأكد") : "✅ Confirm") : (ar ? (gulf ? "🔁 أبغى أغير الموعد" : "🔁 عايز أغير الميعاد") : "🔁 Reschedule") }]);
    const live = viewings.find((x) => x.live && x.status !== "reschedule");
    if (ok) {
      setMsgs((m) => [...m, { role: "assistant", content: ar ? (gulf ? `ممتاز 🙌 ${live?.agent || "المستشار"} بيرسل لك اللوكيشن قبل الموعد بساعة.` : `ممتاز 🙌 ${live?.agent || "المستشار"} هيبعتلك اللوكيشن قبل المعاد بساعة.`) : `Perfect 🙌 ${live?.agent || "Your agent"} will send you the location pin an hour before.` }]);
      setViewings((vs) => vs.map((x) => (x.live && x.id === live?.id ? { ...x, status: "confirmed" } : x)));
    } else {
      setMsgs((m) => [...m, { role: "assistant", content: ar ? (gulf ? "ولا يهمك 👍 أي يوم ووقت يناسبك أكثر؟" : "ولا يهمك 👍 أي يوم ووقت يناسبك أكتر؟") : "No problem 👍 which day and time suit you better?" }]);
      setViewings((vs) => vs.map((x) => (x.live && x.id === live?.id ? { ...x, status: "reschedule" } : x)));
      setState((s) => ({ ...s, viewing: { ...s.viewing, date: "", time: "", status: "collecting" } }));
    }
  }

  function receiveFollowup(text: string) {
    setMsgs((m) => [...m, { role: "assistant", content: ar ? "بعد 3 أسابيع ⏱" : "3 weeks later ⏱", kind: "divider" }, { role: "assistant", content: text, kind: "followup" }]);
  }

  const lastIdx = msgs.length - 1;
  const showChips = !started;
  const score = scoreLead(state);

  return (
    <div className="demo">
      <header className="topbar">
        <a href="/" className="brand"><span className="dot" />Realtor Autopilot</a>
        <div className="top-right">
          <label className="switch">
            Sample agency
            <select value={aid} onChange={(e) => setAid(e.target.value)}>
              {AGENCIES.filter((x) => !x.hidden || x.id === aid).map((x) => <option key={x.id} value={x.id}>{x.name} · {x.city}</option>)}
            </select>
          </label>
          <a className="btn small" href={`https://wa.me/${WA_ALI}?text=${encodeURIComponent("Hi Ali, I tried the Realtor Autopilot demo. I'd like this for my agency.")}`} target="_blank" rel="noreferrer">Get this for my agency</a>
        </div>
      </header>

      <nav className="steps five" aria-label="The 5 steps">
        {STEPS.map((s) => (
          <button key={s.n} className={`step ${step === s.n ? "on" : ""}`} onClick={() => go(s.n)}>
            <b>{s.n}</b><span><strong>{s.title}</strong><small>{s.sub}</small></span>
          </button>
        ))}
      </nav>

      <div className="stage">
        {/* ── Lead's phone ─────────────────────── */}
        <section className="phone" aria-label="Lead's WhatsApp">
          <div className="wa-head">
            <div className="avatar">{a.avatar}</div>
            <div><strong>{a.name}</strong><small>{loading ? "typing…" : "online · replies instantly"}</small></div>
          </div>
          <div className="wa-body" ref={bodyRef}>
            {msgs.map((m, i) =>
              m.kind === "divider" ? (
                <div key={i} className="divider">{m.content}</div>
              ) : (
                <div key={i} className={`bubble ${m.role === "user" ? "out" : "in"} ${m.kind === "followup" ? "promo" : ""}`}>
                  {m.kind === "followup" && <span className="tag">Follow-up</span>}
                  {wa(m.content)}
                  {m.kind === "reminder" && i === lastIdx && (
                    <div className="stars">
                      <button onClick={() => answerReminder(true)}>{ar ? "✅ تأكيد" : "✅ Confirm"}</button>
                      <button onClick={() => answerReminder(false)}>{ar ? "🔁 تغيير الميعاد" : "🔁 Reschedule"}</button>
                    </div>
                  )}
                </div>
              ),
            )}
            {loading && <div className="bubble in typing"><i /><i /><i /></div>}
          </div>
          {showChips && (
            <div className="chips">
              {a.suggestions.map((s) => <button key={s} dir={rtl(s) ? "rtl" : "ltr"} onClick={() => send(s)}>{s}</button>)}
            </div>
          )}
          {error && <div className="err">{error}</div>}
          <form className="wa-input" onSubmit={(e) => { e.preventDefault(); send(input); }}>
            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Type like a buyer or tenant…" dir="auto" />
            <button type="submit" disabled={loading || !input.trim()} aria-label="Send">➤</button>
          </form>
        </section>

        {/* ── Agency dashboard ───────────────────── */}
        <section className="dash" aria-label="Agency dashboard">
          <div className="tabs">
            <button className={tab === "leadgen" ? "on" : ""} onClick={() => go(0)}>Lead gen</button>
            <button className={tab === "leads" ? "on" : ""} onClick={() => go(started ? 2 : 1)}>Leads <em>{started ? "1" : ""}</em></button>
            <button className={tab === "viewings" ? "on" : ""} onClick={() => go(3)}>Viewings <em>{viewings.filter((v) => v.live).length || ""}</em></button>
            <button className={tab === "followup" ? "on" : ""} onClick={() => go(4)}>Follow-up</button>
          </div>

          {tab === "leadgen" && <LeadGen a={a} />}
          {tab === "leads" && <Leads a={a} state={state} score={score} agent={agentName} started={started} handoffs={handoffs} flash={flash} />}
          {tab === "viewings" && <Viewings viewings={viewings} remind={remind} />}
          {tab === "followup" && <Followup a={a} liveName={state.customer.name} liveWants={wantsOf(a, state, ar)} onSend={receiveFollowup} />}
        </section>
      </div>
    </div>
  );
}

function Leads({ a, state, score, agent, started, handoffs, flash }: { a: Agency; state: State; score: Score; agent: string; started: boolean; handoffs: string[]; flash: number }) {
  const l = state.lead;
  const liveStage: Lead["stage"] = state.viewing.status === "confirmed" ? "viewing" : score.label === "cold" ? "new" : "qualified";
  const cols: [Lead["stage"], string][] = [["new", "New"], ["qualified", "Qualified"], ["viewing", "Viewing booked"]];
  const field = (k: string, v: string) => <div><small>{k}</small><b className={v ? "" : "empty"}>{v || "…"}</b></div>;
  const sent = state.shortlist.map((id) => a.listings.find((x) => x.id === id)!).filter(Boolean);

  return (
    <div className="pane" key={flash}>
      <div className="kpis">
        <div><small>Leads this month</small><b>{a.leads.length + 214 + (started ? 1 : 0)}</b></div>
        <div><small>Avg first reply</small><b>4 sec</b></div>
        <div><small>Qualified by AI</small><b>61%</b></div>
        <div><small>Viewings booked (wk)</small><b>{18 + (state.viewing.status === "confirmed" ? 1 : 0)}</b></div>
      </div>
      {handoffs.map((h, i) => <div key={i} className="alert">🙋 Needs an agent: {h}</div>)}

      {!started ? (
        <div className="hint">👈 Message the agency like a buyer or tenant (or tap a suggestion). Your lead card appears here and fills in live as the assistant qualifies you.</div>
      ) : (
        <article className="lead-live">
          <header>
            <div><span className="badge-inline">LIVE · from your chat</span><h3>{state.customer.name || "New WhatsApp lead"}</h3></div>
            <div className={`score ${score.label}`}><b>{LABEL[score.label]}</b><small>{score.points}/12</small></div>
          </header>
          <div className="meter"><i style={{ width: `${Math.min(100, (score.points / 12) * 100)}%` }} className={score.label} /></div>
          <div className="fields">
            {field("Looking to", l.intent ? `${l.intent}${l.purpose ? ` · ${l.purpose === "invest" ? "investment" : "to live"}` : ""}` : "")}
            {field("Area", l.areas)}
            {field("Size", [l.bedrooms && `${l.bedrooms} bed`, l.type].filter(Boolean).join(" · "))}
            {field("Budget", l.budget ? money(a, l.budget) : "")}
            {field("Payment", l.payment)}
            {field("Timeline", l.timeline_months === null ? "" : l.timeline_months === 0 ? "ASAP" : `${l.timeline_months} months`)}
          </div>
          {score.missing.length > 0 && <p className="fine">Still to learn: {score.missing.join(", ")}</p>}
          {sent.length > 0 && (
            <div className="sent">
              <small>Units sent</small>
              {sent.map((x) => <span key={x.id}>{x.ref} · {bedsLabel(x)} {x.area}</span>)}
            </div>
          )}
          {agent && score.label !== "cold" && <p className="routed">→ Routed to <b>{agent}</b>{score.label === "hot" ? " · 🔥 alert sent to their phone" : ""}</p>}
        </article>
      )}

      <div className="board">
        {cols.map(([stage, label]) => (
          <div className="col" key={stage}>
            <h4>{label}</h4>
            {started && liveStage === stage && (
              <article className="ticket live">
                <header><strong>{state.customer.name || "WhatsApp lead"}</strong><span>now</span></header>
                <small>{[l.bedrooms && `${l.bedrooms}BR`, l.areas].filter(Boolean).join(" · ") || "qualifying…"}</small>
                <footer><b>{l.budget ? money(a, l.budget) : "—"}</b><span className={`pill ${score.label}`}>{score.label}</span></footer>
                <span className="badge">you</span>
              </article>
            )}
            {a.leads.filter((x) => x.stage === stage).map((x) => (
              <article key={x.name} className="ticket">
                <header><strong>{x.name}</strong><span>{x.source}</span></header>
                <small>{x.wants}</small>
                <footer><b>{money(a, x.budget)}</b><span className="fine">{x.lastContactDays ? `${x.lastContactDays}d ago` : "today"}</span></footer>
              </article>
            ))}
          </div>
        ))}
      </div>
      <p className="fine">In production every qualified lead also lands in your CRM or a Google Sheet, and the assigned agent gets a Telegram/WhatsApp alert with the full summary. Numbers in the tiles are illustrative.</p>
    </div>
  );
}

const V_LABEL: Record<VStatus, string> = { booked: "Booked", reminded: "Reminder sent", confirmed: "Confirmed ✓", reschedule: "Rescheduling…" };

function Viewings({ viewings, remind }: { viewings: ViewingRow[]; remind: (v: ViewingRow) => void }) {
  const live = viewings.find((v) => v.live);
  return (
    <div className="pane">
      <div className="kpis">
        <div><small>Viewings this week</small><b>{viewings.length + 17}</b></div>
        <div><small>Booked by AI</small><b>{viewings.length + 11}</b></div>
        <div><small>Show-up rate</small><b>87%</b></div>
        <div><small>Agent hours saved</small><b>~14 h</b></div>
      </div>
      {!live && <div className="hint">Ask about a unit in the chat and say you&apos;d like to see it (e.g. “can I view it Saturday at 12?”). The confirmed viewing lands here with the agent who covers that area.</div>}
      {live?.status === "booked" && <div className="hint">Now send the day-before reminder 👇 The client can confirm or reschedule right in WhatsApp.</div>}
      <div className="bookings">
        {viewings.map((v) => (
          <div key={v.id} className={`vrow ${v.live ? "live" : ""}`}>
            <b>{v.time}</b>
            <span>{v.date}</span>
            <span><strong>{v.client}</strong><em>{v.mode === "video" ? "🎥 video tour" : "📍 site visit"} · {v.ref} · {v.area}</em></span>
            <span className="agent">{v.agent}</span>
            <span className={`vs ${v.status}`}>{V_LABEL[v.status]}</span>
            {v.live && v.status === "booked" ? <button className="btn small" onClick={() => remind(v)}>Send reminder</button> : <span />}
          </div>
        ))}
      </div>
      <p className="fine">Viewings are only offered inside your viewing hours and notice rules. In production they also go to each agent&apos;s Google Calendar, and the reminder is a Meta-approved WhatsApp template.</p>
    </div>
  );
}

function Followup({ a, liveName, liveWants, onSend }: { a: Agency; liveName: string; liveWants: string; onSend: (t: string) => void }) {
  const segments = useMemo(() => ({
    quiet: { label: "Buyers quiet 14+ days", list: a.leads.filter((l) => l.intent === "buy" && l.lastContactDays >= 14 && l.stage !== "viewing") },
    viewed: { label: "Viewed, no offer", list: a.leads.filter((l) => l.intent === "buy" && l.stage === "viewed") },
    renters: { label: "Renters", list: a.leads.filter((l) => l.intent === "rent") },
  }), [a]);
  const presetsFor = (k: string) => k === "renters"
    ? (a.currency === "SAR" ? ["A unit matching your search is available now, Ejar contract with 2 payments a year", "A family villa near schools just became available"] : a.currency === "EGP" ? ["A furnished unit in your area just became available", "Rents in your compound are going up next season, a unit is free now"] : ["A unit matching your search is available from 1 Nov", "A 1-cheque discount just came up on a unit you'd like"])
    : a.currency === "SAR"
    ? ["A new off-plan project just launched in North Riyadh, with payment in construction stages", "A ready villa matching your budget just came on the market, bank financing accepted", "مشروع جديد على الخارطة شمال الرياض والدفع على مراحل"]
    : a.currency === "EGP"
    ? ["A new phase just launched with 5% down and 10-year installments", "A ready resale unit in your area just came down in price", "مرحلة جديدة نزلت بمقدم 5% وتقسيط لحد 10 سنين"]
    : ["A new off-plan launch with a 60/40 payment plan just opened", "A ready unit matching your search just came on the market", "مشروع جديد بخطة سداد 60/40 وتسليم 2027"];
  const [seg, setSeg] = useState<keyof typeof segments>("quiet");
  const presets = presetsFor(seg);
  const [hook, setHook] = useState(presets[0]);
  const [lang, setLang] = useState<"en" | "ar">("en");
  const [tpl, setTpl] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(0);
  const [rate, setRate] = useState(12);

  const list = segments[seg].list;
  const sales = (seg === "renters" ? a.leads : list).filter((l) => l.intent === "buy");
  const avgDeal = sales.reduce((s, l) => s + l.budget, 0) / Math.max(1, sales.length);
  const fee = 0.02;
  const fill = (name: string, wants: string) => tpl.replaceAll("{name}", first(name)).replaceAll("{wants}", wants);

  async function write() {
    setBusy(true); setSent(0);
    try {
      const res = await fetch("/api/followup", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ agencyId: a.id, hook, segment: segments[seg].label, language: lang }) });
      setTpl((await res.json()).template || "");
    } finally { setBusy(false); }
  }
  function send() {
    let n = 0;
    const id = setInterval(() => { n += 1; setSent(n); if (n >= list.length) clearInterval(id); }, 90);
    onSend(fill(liveName || (lang === "ar" ? "يا فندم" : "there"), liveWants || (lang === "ar" ? "الوحدة المناسبة" : "the right place")));
  }

  return (
    <div className="pane">
      <div className="seg">
        {(Object.keys(segments) as (keyof typeof segments)[]).map((k) => (
          <button key={k} className={seg === k ? "on" : ""} onClick={() => { setSeg(k); setSent(0); setTpl(""); setHook(presetsFor(k)[0]); }}>{segments[k].label} <em>{segments[k].list.length}</em></button>
        ))}
      </div>
      <label className="field">Reason to reach out
        <input value={hook} onChange={(e) => setHook(e.target.value)} dir="auto" />
      </label>
      <div className="presets">{presets.map((p) => <button key={p} onClick={() => setHook(p)} dir="auto">{p}</button>)}</div>
      <div className="row">
        <div className="seg small">
          <button className={lang === "en" ? "on" : ""} onClick={() => setLang("en")}>English</button>
          <button className={lang === "ar" ? "on" : ""} onClick={() => setLang("ar")}>عربي</button>
        </div>
        <button className="btn" onClick={write} disabled={busy}>{busy ? "Writing…" : tpl ? "Rewrite with AI" : "Write the message with AI"}</button>
      </div>

      {tpl && (
        <>
          <h4 className="sub">Preview: each lead gets their own name and what they asked for</h4>
          <div className="previews">
            {list.slice(0, 3).map((l) => (
              <div key={l.name} className="pv"><small>{l.name} · {l.source} · {l.lastContactDays}d quiet</small><p dir="auto">{wa(fill(l.name, l.wants))}</p></div>
            ))}
          </div>
          <div className="row">
            <button className="btn go" onClick={send} disabled={sent > 0}>{sent ? `Sent ${sent}/${list.length} ✓` : `Send to ${list.length} leads (demo)`}</button>
            <span className="fine">The demo sends nothing for real. One copy lands in the phone so you can see it.</span>
          </div>
          <div className="estimate">
            <label>If <input type="range" min={3} max={30} value={rate} onChange={(e) => setRate(+e.target.value)} /> <b>{rate}%</b> reply and 1 in 10 of those buys</label>
            <p>On a real list of 500 past leads: {Math.round(500 * rate / 100)} conversations restarted ≈ {+(500 * rate / 100 / 10).toFixed(1)} deals × ~{money(a, avgDeal * fee)} commission (2% of an average {money(a, avgDeal)} deal) ≈ <b>{money(a, 500 * rate / 100 / 10 * avgDeal * fee)}</b> from one message.</p>
            <small>An estimate from your slider, not a guarantee. Follow-ups use Meta-approved templates, go only to leads who contacted you, and Meta charges a small per-message fee.</small>
          </div>
        </>
      )}
      {!tpl && (
        <table className="crm">
          <thead><tr><th>Lead</th><th>Wants</th><th>Budget</th><th>Last contact</th></tr></thead>
          <tbody>{list.map((l) => <tr key={l.name}><td>{l.name}</td><td>{l.wants}</td><td>{money(a, l.budget)}</td><td>{l.lastContactDays}d ago</td></tr>)}</tbody>
        </table>
      )}
    </div>
  );
}
