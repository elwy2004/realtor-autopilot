# Realtor Autopilot

AI lead engine for real-estate brokerages, in 5 steps: **0. brings buyers in** (Meta ads → home-finder quiz / listing landing pages) → 1. replies to every lead in seconds → 2. qualifies and sends matching listings → 3. books viewings with the right agent → 4. follows up with leads who went quiet.

- `/`: sales page with pricing (EGP / SAR / AED) and a "what's one extra deal worth" calculator
- `/demo`: the lead's WhatsApp on the left, the agency dashboard (Leads / Viewings / Follow-up) on the right
- `/api/chat`: the brain, used by the demo
- `/api/whatsapp`: live WhatsApp Cloud API webhook, using the same brain
- `/api/lead`: instant first reply for leads from ads, portals and web forms (via Make/Zapier)
- `/api/followup`: writes follow-up messages
- `/find/<agency>`: Step 0 home-finder quiz (5 taps → matches → name + WhatsApp). The ad destination.
- `/l/<agency>/<ref>`: Step 0 landing page for every listing (lead form, similar homes, OG tags for sharing)
- `/api/capture`: public form endpoint behind both funnels (honeypot, rate limit, consent required) → `lib/intake.ts`
- `/api/meta-leads`: native Facebook/Instagram Lead Ads webhook → WhatsApp in seconds
- `/api/ads`: writes 3 Meta ad variants (EN + AR) for a listing; targeting/budget rules live in `lib/ads.ts` (housing-safe: location + language + Advantage+, no demographics)

Every lead source goes through `intake()` in `lib/intake.ts`: store (Upstash `leads:<agency>`), alert the agent, seed the WhatsApp conversation with the answers + matches (`stateFromAnswers` in `lib/match.ts`), and send the approved opener template when live.

Run it: `npm run dev` (port 3205). It needs `GEMINI_API_KEY` in `.env.local` (free tier). Model fallback chain lives in `lib/gemini.ts`.

## Make a demo for a prospect (about 20 minutes)
1. Copy an agency object in `lib/agencies.ts`. Paste 8–15 of their real listings (from their Property Finder / Bayut / Aqarmap / Nawy page or IG), their areas, agent first names and viewing hours. Set `hidden: true`.
2. Deploy, then send them `https://<domain>/demo?a=<id>`.

The model only chooses listing ids. Prices, payment plans, sizes and refs are printed from `listings` by code (`card()` in `lib/brain.ts`). The lead score is computed from the facts collected (`scoreLead`), and the agent is picked by area (`agentFor`).

## Going live (per client)
1. Agency's Meta Business account → developers.facebook.com → app → WhatsApp product → add a number (a dedicated leads number is easiest; a Cloud API number can't also run in the WhatsApp Business phone app).
2. Permanent System User token with `whatsapp_business_messaging`.
3. Create and get approved a template named `new_lead_opener` (2 body variables: first name, listing/source), plus `viewing_reminder` and follow-up templates.
4. Env vars on a per-client Vercel deployment:
   - `AGENCY_ID`: the id in `lib/agencies.ts`
   - `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_VERIFY_TOKEN`, `WHATSAPP_APP_SECRET`
   - `WHATSAPP_LEAD_TEMPLATE` (default `new_lead_opener`), `WHATSAPP_LEAD_TEMPLATE_LANG` (default `en`; use `ar` for an Arabic template)
   - `LEAD_SECRET`: shared secret for `/api/lead`
   - `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN`: conversation memory (required on Vercel)
   - Agent alerts: `TELEGRAM_BOT_TOKEN` + `TELEGRAM_CHAT_ID`, and/or `NOTIFY_WEBHOOK_URL` (Make/Zapier/Apps Script → Sheet or CRM)
5. Meta webhook → `https://<domain>/api/whatsapp`, subscribe to `messages`.
6. Lead sources → Make/Zapier scenario: trigger (Facebook Lead Ads / portal lead email parser / website form) → HTTP POST `https://<domain>/api/lead` with header `x-lead-secret` and `{name, phone, source, listing, message}`.

Still per-client in production: day-before viewing reminders (scheduled from the Sheet/Calendar via Make with the `viewing_reminder` template), Google Calendar per agent, and follow-up campaigns (approved marketing template, only to leads who contacted the agency; Meta bills per message).

## Step 0: lead generation (per client)
1. In `lib/agencies.ts` set `whatsapp` (agency number, digits) so the funnel's success screen opens WhatsApp with a ready message (lead-initiated = no template needed, and the bot already knows their answers). Set `metaPixelId` to fire PageView + Lead. Remove `sample: true`.
2. Pages to use as ad destinations: `https://<domain>/find/<id>` (quiz, best for cold traffic) and `https://<domain>/l/<id>/<ref>` (one unit). Add UTM params; they are stored with the lead.
3. Meta Lead Ads (instant forms), native: in the client's Meta app add the **Webhooks → Page → leadgen** subscription to `https://<domain>/api/meta-leads` with `META_VERIFY_TOKEN`; set `META_APP_SECRET` and `META_PAGE_TOKEN` (page token with `leads_retrieval`, `pages_manage_metadata`), and subscribe the app to the page (`POST /{page-id}/subscribed_apps?subscribed_fields=leadgen`). Form questions named like `budget`, `area`, `bedrooms`, `payment`, `timeline`, `buy_or_rent` are mapped automatically.
4. Ads: use the Lead gen tab in `/demo?a=<id>` to write copy + download creatives, then build the campaign in the client's Ads Manager (their ad account, their card). Real-estate ads may require the **Housing** special ad category; the generated targeting already respects it.
5. Captured leads: `LRANGE leads:<id> 0 50` in Upstash, plus every one is pushed to Telegram / `NOTIFY_WEBHOOK_URL` (Sheet/CRM).
