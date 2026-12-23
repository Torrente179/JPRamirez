import type { Metadata } from "next";
import { Hero } from "@/components/hero";
import { Ride } from "@/components/ride";
import { getLang, pageAlternates } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const lang = await getLang(params);
  return { alternates: pageAlternates(lang, "/") };
}

export default async function Home({ params }: PageProps<"/[lang]">) {
  const lang = await getLang(params);
  return (
    <>
      <Hero lang={lang} />
      <Ride lang={lang} />
    </>
  );
}
