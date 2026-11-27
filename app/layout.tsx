import type { Metadata, Viewport } from "next";
import { Fraunces, Inter, IBM_Plex_Sans_Arabic } from "next/font/google";
import "./globals.css";

const display = Fraunces({ subsets: ["latin"], variable: "--f-display", weight: ["500", "700"] });
const body = Inter({ subsets: ["latin"], variable: "--f-body" });
const arabic = IBM_Plex_Sans_Arabic({ subsets: ["arabic"], variable: "--f-ar", weight: ["400", "600"] });

export const metadata: Metadata = {
  title: "Realtor Autopilot · Every property lead answered, qualified and booked",
  description: "An AI assistant on your brokerage's WhatsApp: replies to every portal and ad lead in seconds, qualifies budget and timeline, sends matching listings, books viewings and follows up. For real-estate agencies in Egypt and the Gulf.",
  icons: { icon: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🏠</text></svg>" },
};
export const viewport: Viewport = { themeColor: "#0e1316", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${arabic.variable}`}>
      <body>{children}</body>
    </html>
  );
}
