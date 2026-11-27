// Funnel copy, English + Arabic. Dialect follows the agency's market.
export type Lang = "en" | "ar";

export function t(lang: Lang, eg: boolean) {
  const ar = lang === "ar";
  return {
    dir: ar ? "rtl" : "ltr",
    finderTitle: ar ? (eg ? "لاقي بيتك في 30 ثانية" : "اعثر على بيتك في 30 ثانية") : "Find your home in 30 seconds",
    finderSub: ar ? (eg ? "جاوب على كام سؤال وإحنا نبعتلك أنسب الوحدات على الواتساب فوراً." : "جاوب على كم سؤال ونرسل لك أنسب الوحدات على الواتساب فوراً.") : "Answer a few quick questions and get the best-matching units on WhatsApp, instantly.",
    q: {
      intent: ar ? (eg ? "بتدور على إيه؟" : "وش تبحث عنه؟") : "What are you looking for?",
      area: ar ? (eg ? "في أنهي منطقة؟" : "أي منطقة؟") : "Which area?",
      beds: ar ? "كام غرفة نوم؟" : "How many bedrooms?",
      budget: ar ? (eg ? "ميزانيتك قد إيه؟" : "كم ميزانيتك؟") : "What's your budget?",
      payment: ar ? (eg ? "هتدفع إزاي؟" : "طريقة الدفع؟") : "How would you pay?",
      timeline: ar ? (eg ? "محتاجها إمتى؟" : "متى تحتاجها؟") : "When do you want to move or buy?",
    },
    buy: ar ? "شراء" : "Buy", rent: ar ? "إيجار" : "Rent",
    anyArea: ar ? "مش مهم / اقترحوا عليّا" : "Open to suggestions",
    studio: ar ? "استوديو" : "Studio", any: ar ? "أي عدد" : "Any",
    cash: ar ? "كاش" : "Cash", installments: ar ? "تقسيط" : "Installments", mortgage: ar ? "تمويل عقاري" : "Mortgage",
    asap: ar ? "فوراً" : "Right away", m3: ar ? "خلال 3 شهور" : "Within 3 months", m6: ar ? "خلال 6 شهور" : "Within 6 months", m12: ar ? "سنة أو أكتر" : "A year or more",
    back: ar ? "رجوع" : "Back",
    found: (n: number) => ar ? `لقينا ${n} وحدات مناسبة لك 🎉` : `We found ${n} homes that match 🎉`,
    priceLocked: ar ? "السعر ونظام السداد هيوصلوك على الواتساب" : "Price & payment plan sent to your WhatsApp",
    formTitle: ar ? (eg ? "ابعتلي التفاصيل على الواتساب" : "أرسل لي التفاصيل على الواتساب") : "Send me the details on WhatsApp",
    name: ar ? "الاسم" : "Your name",
    phone: ar ? "رقم الواتساب" : "WhatsApp number",
    consent: (agency: string) => ar ? `أوافق إن ${agency} تتواصل معايا على الواتساب بخصوص طلبي.` : `I agree that ${agency} may contact me on WhatsApp about my request.`,
    send: ar ? "ابعتهالي على الواتساب" : "Send them to my WhatsApp",
    sending: ar ? "جاري الإرسال…" : "Sending…",
    doneTitle: ar ? "تمام! ✅" : "Done! ✅",
    doneLive: ar ? "افتح الواتساب وابعت الرسالة الجاهزة، وهتوصلك الوحدات والأسعار في ثواني." : "Open WhatsApp and send the ready message: your matches and prices arrive in seconds.",
    openWa: ar ? "افتح الواتساب" : "Open WhatsApp",
    doneDemo: ar ? "دي شركة تجريبية. شوف إيه اللي بيوصل للعميل على الواتساب:" : "This is a sample agency. See what the buyer receives on WhatsApp:",
    seeDemo: ar ? "شوف المحادثة ←" : "See the WhatsApp chat →",
    sample: ar ? "شركة تجريبية · نموذج من Realtor Autopilot" : "Sample agency · demo by Realtor Autopilot",
    privacy: ar ? "بنستخدم رقمك للتواصل بخصوص طلبك بس. مفيش رسايل مزعجة." : "We only use your number to reply about your request. No spam.",
    bookViewing: ar ? "احجز معاينة أو جولة فيديو" : "Book a viewing or video tour",
    similar: ar ? "وحدات مشابهة" : "Similar homes",
    notQuite: ar ? "مش ده اللي بتدور عليه؟ لاقي المناسب في 30 ثانية ←" : "Not quite right? Find your match in 30 seconds →",
    details: { size: ar ? "المساحة" : "Size", plan: ar ? "نظام السداد" : "Payment plan", status: ar ? "الحالة" : "Status", ref: ar ? "رقم الوحدة" : "Ref" },
  };
}
