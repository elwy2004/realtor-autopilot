import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AGENCIES, getAgency, bedsLabel, price } from "@/lib/agencies";
import ListingView from "@/app/f/ListingView";
import Pixel from "@/app/f/Pixel";

export function generateStaticParams() {
  return AGENCIES.flatMap((a) => a.listings.map((l) => ({ agency: a.id, ref: l.ref })));
}

export async function generateMetadata({ params }: PageProps<"/l/[agency]/[ref]">): Promise<Metadata> {
  const { agency, ref } = await params;
  const a = getAgency(agency);
  const l = a.listings.find((x) => x.ref === ref);
  if (!l) return {};
  const title = `${bedsLabel(l)} ${l.type} in ${l.area} · ${price(a, l)}`;
  return { title: `${title} · ${a.name}`, description: `${l.size} · ${l.plan} · ${l.status}. ${l.highlights}.`, openGraph: { title, description: `${l.plan} · ${l.status}` }, robots: a.sample ? { index: false } : undefined };
}

export default async function Page({ params }: PageProps<"/l/[agency]/[ref]">) {
  const { agency, ref } = await params;
  const a = AGENCIES.find((x) => x.id === agency);
  if (!a || !a.listings.some((l) => l.ref === ref)) notFound();
  return <><Pixel id={a.metaPixelId} /><ListingView agencyId={a.id} refId={ref} /></>;
}
