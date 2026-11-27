import type { Metadata } from "next";
import Demo from "./Demo";

export const metadata: Metadata = {
  title: "Live demo · Realtor Autopilot",
  description: "Chat with a sample brokerage's WhatsApp assistant as a property buyer and watch the lead get qualified, matched, booked and followed up.",
};

export default function Page() {
  return <Demo />;
}
