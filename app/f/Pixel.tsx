"use client";
// Meta Pixel for the agency's funnel pages: PageView on load, Lead on submit
// (so Meta optimises ads for people who actually leave their number).
import Script from "next/script";

declare global { interface Window { fbq?: (...args: unknown[]) => void } }

export function trackLead(params: Record<string, unknown>) {
  try { window.fbq?.("track", "Lead", params); } catch { /* pixel blocked */ }
}

export default function Pixel({ id }: { id?: string }) {
  if (!id) return null;
  return (
    <Script id="fb-pixel" strategy="afterInteractive">{`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${id.replace(/\D/g, "")}');fbq('track','PageView');`}</Script>
  );
}
