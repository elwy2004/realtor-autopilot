import { Calculator, Pricing } from "./Pricing";
import { WA_ALI } from "@/lib/offer";

const wa = `https://wa.me/${WA_ALI}?text=${encodeURIComponent("Hi Ali, I'd like to see Realtor Autopilot with my own listings.")}`;

const STEPS = [
  {
    n: "00", title: "Brings the buyers in",
    body: "A 30-second home-finder quiz and a landing page for every listing, fed by Meta ads we write and run for you. Every ad, creative and page is built from your real units, and every lead lands in WhatsApp already qualified.",
    eg: "Meta ad → “Find your home in 30 seconds” → 5 taps → name + WhatsApp → 3 matching units in their chat 4 seconds later",
  },
  {
    n: "01", title: "Replies to every lead in seconds",
    body: "Property Finder, Bayut, Aqarmap, Facebook and Instagram lead ads, website forms and WhatsApp: every new lead gets a WhatsApp reply within seconds, at 2 am, on Friday, while your agents are on viewings.",
    eg: "New lead 02:14 → “Hi Sara 👋 thanks for your interest in NG-104. Buying or renting, and what budget should I search within?”",
  },
  {
    n: "02", title: "Qualifies them and sends the right units",
    body: "It asks the questions your agents ask: buy or rent, area, size, budget, cash or installments, when. Then it sends 1–3 matching units from your inventory, with exact prices and payment plans printed from your own listings.",
    eg: "“عايز 3 غرف في التجمع بالتقسيط حوالي 15 مليون” → 🏠 3BR · 165 m² · New Cairo · EGP 14.9M · 10% down, 8 years",
  },
  {
    n: "03", title: "Books the viewing with the right agent",
    body: "Once they like a unit it books a site visit or a video tour within your viewing hours, assigns the agent who covers that area, sends them a hot-lead alert and reminds the client the day before.",
    eg: "📅 VIEWING BOOKED · Sara · NG-104 · Sat 17 Oct 11:00 · Agent: Yara · Score 10/12 🔥",
  },
  {
    n: "04", title: "Follows up with leads who went quiet",
    body: "Most deals are lost to silence, not to “no”. Every chat builds your lead list with what each person wants. Twice a month it sends a personal follow-up when there's a real reason: a new launch, a price change, a unit that matches.",
    eg: "“Hi Karim 👋 still looking for a townhouse in New Cairo? A new phase just launched with 5% down. Want the details?”",
  },
];

const FAQ = [
  ["Do you actually bring us leads, or only answer them?", "Both, on the Full Funnel plan: we write and run your Meta ads (Facebook + Instagram), build the home-finder quiz and a landing page for every listing, and connect it all to the WhatsApp assistant. On Starter and Growth you bring the leads (portals, your own ads) and we answer, qualify and book them."],
  ["Who pays for the ads?", "You do, directly to Meta from your own ad account and card, so you own the account, the Pixel data and every lead. We recommend starting from 20,000 EGP / 3,000 AED or SAR a month. Our fee is the plan price only, never a percentage of spend or commission."],
  ["What cost per lead should we expect?", "It depends on the area, price point and offer, and nobody honest can promise a number up front. What we promise: every lead gets a reply in seconds and gets qualified, so you pay for leads that actually get worked. You see cost per lead, per viewing and per deal in the monthly report."],
  ["Does it replace my agents?", "No. It does the first 10 minutes of every lead (reply, qualify, match, book) so your agents spend their time on viewings and closing. Anything about negotiation, offers or contracts goes straight to an agent."],
  ["What if the AI gets a price wrong?", "It can't: it only chooses which of your listings to send. Prices, payment plans, sizes and references are printed from your inventory by code. When you change a price, you send me the update and it's live the same day."],
  ["Which lead sources does it connect to?", "WhatsApp directly. Facebook/Instagram lead ads, website forms and portal email leads (Property Finder, Bayut, Dubizzle, Aqarmap, Nawy) connect through Make or Zapier, so the lead gets a WhatsApp message seconds after submitting. We set this up with you."],
  ["Do I need a new WhatsApp number?", "We connect a number to the official WhatsApp Business Platform (Meta's API). Once connected it's used through the platform, not the WhatsApp Business phone app, so most agencies use a dedicated leads number. Agents still get every hot lead on their own phones."],
  ["Will leads know it's automated?", "If they ask, it says honestly that it's the agency's instant assistant and a licensed agent handles every viewing. What leads care about is a fast, correct answer instead of waiting until tomorrow."],
  ["How long does setup take?", "About 7 days: we load your listings, areas, agents and viewing rules, test it with your team on a private number, connect your lead sources, then switch it on."],
];

export default function Home() {
  return (
    <main className="home">
      <header className="topbar">
        <a href="/" className="brand"><span className="dot" />Realtor Autopilot</a>
        <nav>
          <a href="#how">How it works</a>
          <a href="#pricing">Pricing</a>
          <a className="btn small" href="/demo">Try the live demo</a>
        </nav>
      </header>

      <section className="hero">
        <p className="eyebrow">For real-estate brokerages in Egypt and the Gulf</p>
        <h1>More buyers in. Every one answered,<br />qualified and booked<br />for a viewing. <span>On autopilot.</span></h1>
        <p className="lede">We bring buyers in with Meta ads, a home-finder quiz and a landing page for every unit. Then an AI assistant on your WhatsApp replies in seconds, asks budget, area and timeline, sends matching units from your own listings, books viewings with the right agent and follows up with everyone who went quiet.</p>
        <div className="cta">
          <a className="btn big" href="/find/nile-gate">Try it as a buyer →</a>
          <a className="btn big ghost" href={wa} target="_blank" rel="noreferrer">See it with my listings</a>
        </div>
        <p className="fine">Live demo, no sign-up. Take the home-finder quiz, leave a test number and watch the lead arrive in WhatsApp, qualified. <a href="/demo">Or open the agency dashboard →</a></p>
      </section>

      <section className="pains">
        <div><b>Leads go cold in hours</b><p>A lead from last night&apos;s ad gets a reply at noon. By then three other agencies have already called.</p></div>
        <div><b>Agents chase “price?”</b><p>Half the day goes to answering the same questions from people who were never going to buy.</p></div>
        <div><b>Viewings fall through</b><p>No reminder, no confirmation. The client forgets, the agent drives out for nothing.</p></div>
        <div><b>Silence = lost deal</b><p>Hundreds of past leads, and nobody follows up when the right unit or launch comes along.</p></div>
      </section>

      <section id="how" className="how">
        <h2>From ad click to booked viewing, on its own</h2>
        <div className="how-grid">
          {STEPS.map((s) => (
            <article key={s.n}>
              <span className="num">{s.n}</span>
              <h3>{s.title}</h3>
              <p>{s.body}</p>
              <blockquote dir="auto">{s.eg}</blockquote>
            </article>
          ))}
        </div>
        <div className="center"><a className="btn" href="/demo">Watch all 5 in the live demo →</a></div>
      </section>

      <section className="calc-wrap">
        <h2>What is one extra deal worth?</h2>
        <Calculator />
      </section>

      <section id="pricing" className="pricing">
        <h2>Simple monthly pricing</h2>
        <p className="lede center">Less than one junior agent. Working 24/7 from day one.</p>
        <Pricing />
      </section>

      <section className="setup-steps">
        <h2>Live in 7 days</h2>
        <ol>
          <li><b>Day 1:</b> 20-minute call. Send your listings (a spreadsheet, portal export or PDF is fine), areas, agents and viewing hours.</li>
          <li><b>Day 2–4:</b> I build your assistant and your team tests it on a private number.</li>
          <li><b>Day 5–6:</b> Connect your WhatsApp number, your lead sources (ads, portals, website) and the agent alerts.</li>
          <li><b>Day 7:</b> Switch on. I review every conversation in week one and tune it.</li>
        </ol>
      </section>

      <section className="faq">
        <h2>Questions brokers ask</h2>
        {FAQ.map(([q, a]) => (
          <details key={q}><summary>{q}</summary><p>{a}</p></details>
        ))}
      </section>

      <section className="final">
        <h2>See it with your own listings, free</h2>
        <p>Send me 10–20 of your current units (a portal link is enough). Within 48 hours you get a private demo link: your listings, your areas, your agents. If you like it, we switch it on. If not, you owe nothing.</p>
        <a className="btn big" href={wa} target="_blank" rel="noreferrer">Message Ali on WhatsApp</a>
      </section>

      <footer className="foot">Realtor Autopilot · built by Ali Elwy · Cairo · <a href={`https://wa.me/${WA_ALI}`}>+20 112 199 5229</a></footer>
    </main>
  );
}
