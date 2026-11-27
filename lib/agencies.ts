// ─────────────────────────────────────────────────────────────────────────────
// AGENCY PROFILES  —  the only file you edit to make a demo for a prospect.
//
// Copy one object, paste their real listings (from their Property Finder /
// Bayut / Aqarmap / Nawy page or IG posts), areas, agents and viewing rules,
// and set `hidden: true` so it only opens via /demo?a=<id>.
// The AI answers ONLY from this data. It picks listing ids; prices, payment
// plans and agent assignment are always printed from here by code.
// ─────────────────────────────────────────────────────────────────────────────

export type Listing = {
  id: string;
  ref: string;               // the agency's reference, shown to the lead
  intent: "sale" | "rent";
  type: string;              // Apartment, Villa, Townhouse, Studio, Chalet…
  beds: number;              // 0 = studio
  size: string;              // "165 m²" / "780 sqft"
  area: string;              // must match one of `areas`
  project: string;           // compound / building / community
  price: number;             // sale price, or rent per `rentPer`
  rentPer?: "month" | "year";
  plan: string;              // payment plan / cheques, in English
  status: string;            // "Ready to move", "Delivery 2028", "Tenanted until Mar 2027"
  highlights: string;
  hot?: boolean;
};

export type Agent = { name: string; areas: string[]; phone: string };

export type Lead = {
  name: string;
  phone: string;
  source: string;
  intent: "buy" | "rent";
  wants: string;             // "a 3BR in New Cairo": fills {wants} in follow-ups
  budget: number;
  stage: "new" | "qualified" | "viewing" | "viewed" | "offer";
  lastContactDays: number;
};

export type Agency = {
  id: string;
  name: string;
  nameAr: string;
  tagline: string;
  city: string;
  avatar: string;
  currency: "EGP" | "AED" | "SAR";
  tz: string;
  areas: string[];
  hours: string;
  viewings: string;          // when / how viewings and video tours can be booked
  fees: string;              // who pays commission, transfer fees, deposits
  extraInfo: string;
  greeting: string;
  suggestions: string[];
  agents: Agent[];
  listings: Listing[];
  leads: Lead[];             // sample CRM for the pipeline + follow-up steps
  whatsapp?: string;         // agency's WhatsApp number (digits) for click-to-chat; unset = demo
  metaPixelId?: string;      // fires PageView + Lead on the funnel pages
  sample?: boolean;          // invented agency: funnel pages show a "sample" ribbon
  hidden?: boolean;
};

export const AGENCIES: Agency[] = [
  {
    id: "nile-gate",
    name: "Nile Gate Realty",
    nameAr: "نايل جيت للعقارات",
    tagline: "Homes & investments in New Cairo, Sheikh Zayed and the North Coast",
    city: "Cairo",
    avatar: "🏛️",
    currency: "EGP",
    tz: "Africa/Cairo",
    sample: true,
    areas: ["New Cairo", "Mostakbal City", "Sheikh Zayed", "6th of October", "North Coast"],
    hours: "Office Sat–Thu 10:00 am – 8:00 pm. Closed Friday. WhatsApp answered 24/7 by the assistant.",
    viewings:
      "Site visits Sat–Thu between 11:00 am and 6:00 pm, booked at least 3 hours ahead, up to 14 days out. Video tours on WhatsApp video any day 11:00 am – 9:00 pm. North Coast visits on Saturdays only. Visits last about 45 minutes; the agent meets the client at the compound gate.",
    fees:
      "Buyers pay no commission on primary (developer) units. Resale and rentals: 2.5% buyer commission on resale, one month's rent on rentals. Reservation for a primary unit is usually EGP 100,000–200,000, refundable within 14 days per the developer's policy. Prices and plans are as listed today and can change when the developer updates them.",
    extraInfo:
      "We work with the top developers in each area and verify every resale title before a viewing. Most primary units come with 5–10% down payment and 6–10 year installments. Finishing: fully finished unless stated. Office: 90th Street, Fifth Settlement, New Cairo.",
    greeting:
      "أهلاً بيك في نايل جيت للعقارات 🏛️\nHi! Welcome to Nile Gate Realty. Looking to buy, rent or invest? Tell me the area and budget and I'll send you the best matches right now.",
    suggestions: [
      "3 bedroom in New Cairo, budget 15M, installments",
      "عايز شقة 2 غرف في زايد استلام فوري",
      "What's a good investment under 6M?",
      "Do you have chalets in Sahel?",
    ],
    agents: [
      { name: "Yara Mansour", areas: ["New Cairo", "Mostakbal City"], phone: "+20 100 *** 2210" },
      { name: "Hesham Galal", areas: ["Sheikh Zayed", "6th of October"], phone: "+20 122 *** 7764" },
      { name: "Rana Fawzy", areas: ["North Coast"], phone: "+20 111 *** 3051" },
    ],
    listings: [
      { id: "nc-3br", ref: "NG-104", intent: "sale", type: "Apartment", beds: 3, size: "165 m²", area: "New Cairo", project: "Gated compound, Fifth Settlement", price: 14_900_000, plan: "10% down, 8 years", status: "Delivery 2028", highlights: "Garden view, 2 parking spots, clubhouse", hot: true },
      { id: "nc-2br-ready", ref: "NG-118", intent: "sale", type: "Apartment", beds: 2, size: "120 m²", area: "New Cairo", project: "Compound off 90th Street", price: 8_750_000, plan: "Cash, or 50% down + 2 years", status: "Ready to move (resale)", highlights: "Fully finished, ACs installed, near AUC" },
      { id: "nc-town", ref: "NG-131", intent: "sale", type: "Townhouse", beds: 4, size: "240 m²", area: "New Cairo", project: "Townhouse cluster, Golden Square", price: 31_500_000, plan: "5% down, 9 years", status: "Delivery 2029", highlights: "Private garden 110 m², roof" },
      { id: "mc-1br", ref: "NG-142", intent: "sale", type: "Apartment", beds: 1, size: "85 m²", area: "Mostakbal City", project: "New phase launch", price: 5_400_000, plan: "5% down, 10 years", status: "Delivery 2029", highlights: "Launch price, good for rental investment", hot: true },
      { id: "zy-3br", ref: "NG-207", intent: "sale", type: "Apartment", beds: 3, size: "180 m²", area: "Sheikh Zayed", project: "Compound near Mall of Arabia", price: 16_800_000, plan: "10% down, 7 years", status: "Delivery 2027", highlights: "Corner unit, lagoon view" },
      { id: "zy-2br", ref: "NG-211", intent: "sale", type: "Apartment", beds: 2, size: "130 m²", area: "Sheikh Zayed", project: "Compound on Dahshur Link", price: 9_600_000, plan: "Cash, or 40% down + 3 years", status: "Ready to move (resale)", highlights: "Fully finished, kitchen installed" },
      { id: "zy-villa", ref: "NG-219", intent: "sale", type: "Standalone villa", beds: 5, size: "420 m²", area: "Sheikh Zayed", project: "Established compound", price: 58_000_000, plan: "Cash (resale)", status: "Ready to move", highlights: "Pool, 600 m² land, maid's room" },
      { id: "oc-2br", ref: "NG-233", intent: "sale", type: "Apartment", beds: 2, size: "125 m²", area: "6th of October", project: "Compound on Wahat Road", price: 7_200_000, plan: "10% down, 6 years", status: "Delivery 2027", highlights: "Garden option +EGP 600K" },
      { id: "sahel-chalet", ref: "NG-305", intent: "sale", type: "Chalet", beds: 2, size: "110 m²", area: "North Coast", project: "Beach resort, Ras El Hekma", price: 13_500_000, plan: "5% down, 8 years", status: "Delivery summer 2028", highlights: "Second row to the sea, fully finished", hot: true },
      { id: "nc-rent-3br", ref: "NG-R12", intent: "rent", type: "Apartment", beds: 3, size: "175 m²", area: "New Cairo", project: "Compound, Fifth Settlement", price: 65_000, rentPer: "month", plan: "3 months upfront + 1 month deposit", status: "Available now, furnished", highlights: "Fully furnished, pool access" },
      { id: "zy-rent-2br", ref: "NG-R27", intent: "rent", type: "Apartment", beds: 2, size: "120 m²", area: "Sheikh Zayed", project: "Compound near Arkan", price: 38_000, rentPer: "month", plan: "3 months upfront + 1 month deposit", status: "Available 1 Nov, semi-furnished", highlights: "Kitchen + ACs, garden view" },
    ],
    leads: [
      { name: "Mohamed Abdelaziz", phone: "+20 100 *** 4471", intent: "buy", source: "Facebook ad", wants: "a 3BR in New Cairo on installments", budget: 15_000_000, stage: "qualified", lastContactDays: 2 },
      { name: "Sara El-Sayed", phone: "+20 111 *** 9022", intent: "buy", source: "Aqarmap", wants: "a ready 2BR in Sheikh Zayed", budget: 10_000_000, stage: "viewing", lastContactDays: 1 },
      { name: "Ahmed Fouad", phone: "+20 122 *** 1180", intent: "buy", source: "WhatsApp", wants: "an investment unit under 6M", budget: 6_000_000, stage: "new", lastContactDays: 0 },
      { name: "Nadine Kamal", phone: "+20 106 *** 3317", intent: "buy", source: "Instagram", wants: "a chalet on the North Coast", budget: 14_000_000, stage: "viewed", lastContactDays: 19 },
      { name: "Karim Hamdy", phone: "+20 109 *** 5560", intent: "buy", source: "Facebook ad", wants: "a townhouse in New Cairo", budget: 30_000_000, stage: "qualified", lastContactDays: 23 },
      { name: "Mai Ragab", phone: "+20 127 *** 8814", intent: "rent", source: "Property Finder", wants: "a 3BR to rent in New Cairo", budget: 70_000, stage: "viewed", lastContactDays: 16 },
      { name: "Tarek Soliman", phone: "+20 101 *** 2047", intent: "buy", source: "Facebook ad", wants: "a villa in Sheikh Zayed", budget: 60_000_000, stage: "qualified", lastContactDays: 41 },
      { name: "Heba Lotfy", phone: "+20 115 *** 6693", intent: "buy", source: "Aqarmap", wants: "a 2BR in October on installments", budget: 7_500_000, stage: "new", lastContactDays: 34 },
      { name: "Omar Wahba", phone: "+20 128 *** 0738", intent: "buy", source: "Referral", wants: "a 1BR for rental income", budget: 5_500_000, stage: "viewed", lastContactDays: 27 },
      { name: "Rania Adel", phone: "+20 100 *** 5129", intent: "buy", source: "Instagram", wants: "a 3BR in Zayed with early delivery", budget: 17_000_000, stage: "qualified", lastContactDays: 58 },
    ],
  },
  {
    id: "harbor-line",
    name: "Harbor Line Properties",
    nameAr: "هاربر لاين العقارية",
    tagline: "Ready & off-plan homes in Dubai Marina, JVC, Downtown and Dubai Hills",
    city: "Dubai",
    avatar: "🌇",
    currency: "AED",
    tz: "Asia/Dubai",
    sample: true,
    areas: ["Dubai Marina", "JVC", "Downtown Dubai", "Dubai Hills", "Dubai Creek Harbour"],
    hours: "Office Mon–Sat 9:00 am – 7:00 pm. WhatsApp answered 24/7 by the assistant.",
    viewings:
      "Viewings Mon–Sat 10:00 am – 7:00 pm, booked at least 2 hours ahead, up to 14 days out. Tenanted units need 24 hours' notice. Video tours any day 10:00 am – 10:00 pm for overseas buyers. Off-plan: sales-centre visit or video call with the developer's brochure.",
    fees:
      "Buyers: 2% agency fee + 4% DLD transfer fee + trustee/registration fees. Off-plan from the developer: no agency fee to the buyer. Rentals: 5% agency fee + 5% refundable security deposit, Ejari registration. Mortgages available for residents and non-residents through partner banks (typically 20–40% down).",
    extraInfo:
      "RERA-registered brokerage. Golden Visa eligible from AED 2M property value. We help overseas buyers with remote purchase and power of attorney. Office: Marina Plaza, Dubai Marina.",
    greeting:
      "Hi, welcome to Harbor Line Properties 🌇\nأهلاً وسهلاً! Buying, renting or investing in Dubai? Share the area and budget and I'll send matching units right away.",
    suggestions: [
      "1 bed in Marina to buy, around 1.7M",
      "أبغى شقة غرفتين للإيجار في JVC",
      "Best off-plan for investment under 1.5M?",
      "Can I get a Golden Visa with a property?",
    ],
    agents: [
      { name: "Lina Haddad", areas: ["Dubai Marina", "JVC"], phone: "+971 50 *** 4128" },
      { name: "Faisal Al Ameri", areas: ["Downtown Dubai", "Dubai Creek Harbour"], phone: "+971 55 *** 9031" },
      { name: "James Porter", areas: ["Dubai Hills"], phone: "+971 52 *** 6675" },
    ],
    listings: [
      { id: "mar-1br", ref: "HL-2214", intent: "sale", type: "Apartment", beds: 1, size: "780 sqft", area: "Dubai Marina", project: "Marina-front tower", price: 1_650_000, plan: "Cash or mortgage", status: "Ready, vacant", highlights: "Partial sea view, high floor, gym & pool", hot: true },
      { id: "mar-2br", ref: "HL-2231", intent: "sale", type: "Apartment", beds: 2, size: "1,250 sqft", area: "Dubai Marina", project: "Tower near Marina Walk", price: 2_750_000, plan: "Cash or mortgage", status: "Tenanted until Mar 2027 (AED 165K/yr)", highlights: "Investor deal, Golden Visa eligible" },
      { id: "jvc-studio", ref: "HL-3302", intent: "sale", type: "Studio", beds: 0, size: "420 sqft", area: "JVC", project: "Off-plan boutique tower", price: 720_000, plan: "60/40: 60% during construction, 40% on handover", status: "Handover Q4 2027", highlights: "Developer price, no agency fee", hot: true },
      { id: "jvc-1br", ref: "HL-3317", intent: "sale", type: "Apartment", beds: 1, size: "750 sqft", area: "JVC", project: "Community-view building", price: 1_050_000, plan: "Cash or mortgage", status: "Ready, tenanted until Jan 2027", highlights: "Rented at AED 78K/yr" },
      { id: "dt-2br", ref: "HL-1108", intent: "sale", type: "Apartment", beds: 2, size: "1,380 sqft", area: "Downtown Dubai", project: "Boulevard tower", price: 3_900_000, plan: "Cash or mortgage", status: "Ready, vacant", highlights: "Burj Khalifa view, Golden Visa eligible" },
      { id: "dh-villa", ref: "HL-4410", intent: "sale", type: "Villa", beds: 4, size: "3,200 sqft", area: "Dubai Hills", project: "Gated villa community", price: 6_800_000, plan: "Cash or mortgage", status: "Ready, vacant", highlights: "Park-facing, private garden, maid's room" },
      { id: "dch-1br", ref: "HL-5103", intent: "sale", type: "Apartment", beds: 1, size: "690 sqft", area: "Dubai Creek Harbour", project: "Off-plan waterfront tower", price: 1_450_000, plan: "70/30: 70% during construction, 30% on handover", status: "Handover Q2 2028", highlights: "Creek view, no agency fee" },
      { id: "jvc-rent-2br", ref: "HL-R330", intent: "rent", type: "Apartment", beds: 2, size: "1,100 sqft", area: "JVC", project: "New building with pool", price: 120_000, rentPer: "year", plan: "4 cheques", status: "Available now, unfurnished", highlights: "Balcony, covered parking" },
      { id: "mar-rent-1br", ref: "HL-R221", intent: "rent", type: "Apartment", beds: 1, size: "820 sqft", area: "Dubai Marina", project: "Marina-view tower", price: 115_000, rentPer: "year", plan: "2 cheques", status: "Available 1 Nov, furnished", highlights: "Marina view, walk to tram" },
    ],
    leads: [
      { name: "Rashid Al Mansoori", phone: "+971 50 *** 7713", intent: "buy", source: "Property Finder", wants: "a 1BR to buy in Dubai Marina", budget: 1_700_000, stage: "qualified", lastContactDays: 1 },
      { name: "Priya Nair", phone: "+971 55 *** 2240", intent: "rent", source: "Bayut", wants: "a 2BR to rent in JVC", budget: 125_000, stage: "viewing", lastContactDays: 0 },
      { name: "Abdullah Al Qahtani", phone: "+966 55 *** 1903", intent: "buy", source: "Instagram", wants: "a Golden Visa property", budget: 2_500_000, stage: "new", lastContactDays: 0 },
      { name: "Elena Petrova", phone: "+7 916 *** 4471", intent: "buy", source: "Property Finder", wants: "an off-plan studio for investment", budget: 800_000, stage: "viewed", lastContactDays: 18 },
      { name: "Omar Haddad", phone: "+971 52 *** 8810", intent: "buy", source: "Facebook ad", wants: "a villa in Dubai Hills", budget: 7_000_000, stage: "qualified", lastContactDays: 25 },
      { name: "Sarah Mitchell", phone: "+44 7700 *** 312", intent: "buy", source: "Bayut", wants: "a Downtown 2BR with a view", budget: 4_000_000, stage: "viewed", lastContactDays: 31 },
      { name: "Khalid Al Shamsi", phone: "+971 56 *** 5521", intent: "buy", source: "Referral", wants: "a tenanted 1BR for investment", budget: 1_100_000, stage: "qualified", lastContactDays: 44 },
      { name: "Fatima Zahra", phone: "+971 50 *** 6402", intent: "rent", source: "Dubizzle", wants: "a 1BR to rent in the Marina", budget: 115_000, stage: "new", lastContactDays: 21 },
      { name: "Hassan Raza", phone: "+92 300 *** 7781", intent: "buy", source: "Facebook ad", wants: "an off-plan unit with a payment plan", budget: 1_500_000, stage: "viewed", lastContactDays: 37 },
    ],
  },
  {
    id: "rawabi-keys",
    name: "Rawabi Keys Realty",
    nameAr: "روابي كيز العقارية",
    tagline: "Villas, townhouses and apartments in North Riyadh",
    city: "Riyadh",
    avatar: "🏡",
    currency: "SAR",
    tz: "Asia/Riyadh",
    sample: true,
    areas: ["Al Malqa", "Al Narjis", "Hittin", "Al Yasmin", "Al Arid"],
    hours: "Office Sun–Thu 9:30 am – 12:30 pm and 4:30 – 10:00 pm, Saturday 4:30 – 10:00 pm. Closed Friday. WhatsApp answered 24/7 by the assistant.",
    viewings:
      "Viewings Sun–Thu 10:00 am – 12:30 pm and 4:30 – 9:30 pm, Saturday 4:30 – 9:30 pm, booked at least 3 hours ahead, up to 14 days out. No viewings on Friday. Video tours on WhatsApp any day until 10:00 pm. Off-plan units: sales-centre visit or video call.",
    fees:
      "Licensed brokerage. Brokerage fee 2.5% of the sale price, and 2.5% of the annual rent on rentals, per the Real Estate Brokerage regulations. Rental contracts are registered on Ejar. Bank financing available through partner banks; eligibility for housing support (Sakani) is confirmed by the bank, not by us. Off-plan units are sold under the developer's Wafi-licensed payment schedule.",
    extraInfo:
      "We verify the title deed (sakk) before any viewing. Families and individuals welcome. Office: Prince Mohammed bin Salman Road, Al Malqa, Riyadh.",
    greeting:
      "حياك الله في روابي كيز العقارية 🏡\nHi! Looking to buy, rent or invest in North Riyadh? Tell me the area and budget and I'll send matching units right away.",
    suggestions: [
      "أبغى فيلا في النرجس بحدود 3 مليون بتمويل بنكي",
      "شقة 3 غرف للإيجار في الياسمين",
      "Townhouse in Al Malqa, ready to move",
      "وش أفضل مشروع على الخارطة للاستثمار؟",
    ],
    agents: [
      { name: "Abdulrahman Al Otaibi", areas: ["Al Malqa", "Hittin"], phone: "+966 55 *** 4410" },
      { name: "Faisal Al Qahtani", areas: ["Al Narjis", "Al Arid"], phone: "+966 50 *** 9273" },
      { name: "Nouf Al Harbi", areas: ["Al Yasmin"], phone: "+966 53 *** 6618" },
    ],
    listings: [
      { id: "nj-villa", ref: "RK-210", intent: "sale", type: "Villa", beds: 5, size: "360 m²", area: "Al Narjis", project: "Modern villa, street-facing", price: 2_950_000, plan: "Cash or bank financing", status: "Ready to move", highlights: "Driver's room, roof annex, 2 parking", hot: true },
      { id: "nj-town", ref: "RK-214", intent: "sale", type: "Townhouse", beds: 4, size: "250 m²", area: "Al Narjis", project: "Gated townhouse cluster", price: 1_880_000, plan: "Cash or bank financing", status: "Ready to move", highlights: "Private entrance, small garden" },
      { id: "mq-3br", ref: "RK-118", intent: "sale", type: "Apartment", beds: 3, size: "165 m²", area: "Al Malqa", project: "Boutique building near PMBS Road", price: 1_250_000, plan: "Cash or bank financing", status: "Ready to move", highlights: "Ground floor with private garden option", hot: true },
      { id: "mq-town", ref: "RK-125", intent: "sale", type: "Townhouse", beds: 4, size: "230 m²", area: "Al Malqa", project: "Corner townhouse", price: 2_150_000, plan: "Cash or bank financing", status: "Ready to move", highlights: "Smart-home wiring, maid's room" },
      { id: "ht-villa", ref: "RK-301", intent: "sale", type: "Villa", beds: 6, size: "480 m²", area: "Hittin", project: "Standalone villa", price: 4_600_000, plan: "Cash or bank financing", status: "Ready to move", highlights: "Pool, elevator, majlis" },
      { id: "ar-offplan", ref: "RK-402", intent: "sale", type: "Apartment", beds: 3, size: "140 m²", area: "Al Arid", project: "Off-plan residential project", price: 890_000, plan: "10% booking, rest in construction stages (Wafi)", status: "Handover Q3 2028", highlights: "Launch price, investor-friendly", hot: true },
      { id: "ys-2br", ref: "RK-508", intent: "sale", type: "Apartment", beds: 2, size: "115 m²", area: "Al Yasmin", project: "New building near King Salman Road", price: 820_000, plan: "Cash or bank financing", status: "Ready to move", highlights: "Rooftop unit, private roof" },
      { id: "ys-rent-3br", ref: "RK-R11", intent: "rent", type: "Apartment", beds: 3, size: "150 m²", area: "Al Yasmin", project: "Family building", price: 75_000, rentPer: "year", plan: "2 payments a year, Ejar contract", status: "Available now", highlights: "Separate majlis, 2 parking" },
      { id: "mq-rent-villa", ref: "RK-R19", intent: "rent", type: "Villa", beds: 5, size: "350 m²", area: "Al Malqa", project: "Villa near schools", price: 180_000, rentPer: "year", plan: "2 payments a year, Ejar contract", status: "Available 1 Dec", highlights: "Garden, driver's room" },
    ],
    leads: [
      { name: "Mohammed Al Dosari", phone: "+966 55 *** 1902", intent: "buy", source: "Snapchat ad", wants: "a villa in Al Narjis with bank financing", budget: 3_000_000, stage: "qualified", lastContactDays: 1 },
      { name: "Sara Al Shehri", phone: "+966 50 *** 7731", intent: "rent", source: "Aqar", wants: "a 3BR to rent in Al Yasmin", budget: 80_000, stage: "viewing", lastContactDays: 0 },
      { name: "Khalid Al Mutairi", phone: "+966 53 *** 4468", intent: "buy", source: "Instagram", wants: "an off-plan apartment for investment", budget: 1_000_000, stage: "new", lastContactDays: 0 },
      { name: "Reem Al Ghamdi", phone: "+966 56 *** 2285", intent: "buy", source: "Snapchat ad", wants: "a townhouse in Al Malqa", budget: 2_200_000, stage: "viewed", lastContactDays: 17 },
      { name: "Abdullah Al Shammari", phone: "+966 55 *** 9014", intent: "buy", source: "Bayut", wants: "a villa in Hittin", budget: 5_000_000, stage: "qualified", lastContactDays: 26 },
      { name: "Hessa Al Anazi", phone: "+966 54 *** 3307", intent: "rent", source: "Aqar", wants: "a villa to rent near schools", budget: 190_000, stage: "viewed", lastContactDays: 20 },
      { name: "Turki Al Harbi", phone: "+966 50 *** 6650", intent: "buy", source: "Snapchat ad", wants: "a first home with Sakani financing", budget: 1_300_000, stage: "qualified", lastContactDays: 39 },
      { name: "Lama Al Zahrani", phone: "+966 59 *** 8172", intent: "buy", source: "Instagram", wants: "a 2BR in Al Yasmin", budget: 850_000, stage: "new", lastContactDays: 31 },
    ],
  },
];

export function getAgency(id?: string | null): Agency {
  return AGENCIES.find((a) => a.id === id) || AGENCIES[0];
}

export const AR_CUR: Record<string, string> = { EGP: "جنيه", SAR: "ريال", AED: "درهم" };

/** 14_900_000 → "14.9M EGP", 720_000 → "720K AED", 65_000 → "65,000 EGP". */
export function money(a: Pick<Agency, "currency">, n: number, arabic = false): string {
  const cur = arabic ? AR_CUR[a.currency] : a.currency;
  const v = n >= 1_000_000 ? `${+(n / 1_000_000).toFixed(2)}M` : n >= 200_000 ? `${Math.round(n / 1000)}K` : Math.round(n).toLocaleString("en-US");
  return arabic ? `${v} ${cur}` : `${cur} ${v}`;
}

export function price(a: Agency, l: Listing, arabic = false): string {
  const p = money(a, l.price, arabic);
  if (l.intent === "sale") return p;
  return arabic ? `${p} / ${l.rentPer === "year" ? "سنوياً" : "شهرياً"}` : `${p} / ${l.rentPer}`;
}

export function bedsLabel(l: Listing, arabic = false): string {
  if (l.beds === 0) return arabic ? "استوديو" : "Studio";
  return arabic ? `${l.beds} غرف` : `${l.beds}BR`;
}

export function agentFor(a: Agency, area: string): Agent {
  return a.agents.find((g) => g.areas.includes(area)) || a.agents[0];
}
