import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AGENCIES, getAgency } from "@/lib/agencies";
import Quiz from "@/app/f/Quiz";
import Pixel from "@/app/f/Pixel";

export function generateStaticParams() {
  return AGENCIES.map((a) => ({ agency: a.id }));
}

export async function generateMetadata({ params }: PageProps<"/find/[agency]">): Promise<Metadata> {
  const a = getAgency((await params).agency);
  return { title: `Find your home in 30 seconds · ${a.name}`, description: `Answer 5 quick questions and get matching homes in ${a.areas.slice(0, 3).join(", ")} on WhatsApp.`, robots: a.sample ? { index: false } : undefined };
}

export default async function Page({ params }: PageProps<"/find/[agency]">) {
  const { agency } = await params;
  if (!AGENCIES.some((a) => a.id === agency)) notFound();
  const a = getAgency(agency);
  return <><Pixel id={a.metaPixelId} /><Quiz agencyId={a.id} /></>;
}
