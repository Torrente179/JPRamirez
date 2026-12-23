import type { Metadata } from "next";
import { Ambient } from "@/components/ambient";
import { PageHero } from "@/components/page-hero";
import { SectionHeading } from "@/components/section-heading";
import { aiPractice as practiceData, stackGroups as stackData } from "@/lib/data/stack";
import { getLang, localize, pageAlternates } from "@/lib/i18n";

const copy = {
  title: { en: "Stack", es: "Stack" },
  lede: {
    en: "The tools I use to build AI features and to keep sites running.",
    es: "Las herramientas que uso para crear funciones de IA y mantener los sitios funcionando.",
  },
  tools: { en: "Tools", es: "Herramientas" },
  ai: { en: "How I use AI", es: "Cómo uso la IA" },
  aiAside: {
    en: "How I work with coding agents, and the AI I've already shipped.",
    es: "Cómo trabajo con agentes de programación y la IA que ya tengo en producción.",
  },
};

export async function generateMetadata({ params }: PageProps<"/[lang]/stack">): Promise<Metadata> {
  const lang = await getLang(params);
  return {
    title: copy.title[lang],
    description: copy.lede[lang],
    alternates: pageAlternates(lang, "/stack"),
  };
}

export default async function StackPage({ params }: PageProps<"/[lang]/stack">) {
  const lang = await getLang(params);
  const t = localize(copy, lang);
  const stackGroups = localize(stackData, lang);
  const aiPractice = localize(practiceData, lang);

  return (
    <>
      <PageHero
        title={t.title}
        lede={t.lede}
        ambient="/images/ambient/clouds.webp"
      />

      <section aria-label={t.tools} className="mx-auto max-w-7xl px-4 sm:px-8">
        {stackGroups.map((group) => (
          <section
            key={group.id}
            data-reveal
            className="grid gap-x-16 gap-y-5 border-t border-white/16 py-9 md:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] md:py-12"
            aria-labelledby={`stack-${group.id}`}
          >
            <h2
              id={`stack-${group.id}`}
              className="text-[clamp(1.6rem,2.5vw,2.25rem)] leading-[1.1] font-medium tracking-[-0.035em]"
            >
              {group.title}
            </h2>
            <ul className="flex flex-wrap gap-x-9 gap-y-4 md:pt-1">
              {group.items.map((item) => (
                <li
                  key={item.name}
                  className="flex flex-col"
                >
                  <span className="text-lg leading-[1.4]">{item.name}</span>
                  {item.note && <span className="meta">{item.note}</span>}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </section>

      <section className="relative isolate overflow-clip pt-32 pb-28 md:pt-44 md:pb-40">
        <div className="absolute inset-0 -z-10">
          <Ambient src="/images/ambient/stone.webp" opacity={0.42} />
        </div>
        <div className="mx-auto max-w-7xl px-4 sm:px-8">
          <SectionHeading
            title={t.ai}
            aside={
              <p className="max-w-[400px] text-base leading-[1.7] text-muted-foreground">
                {t.aiAside}
              </p>
            }
          />
          <div className="grid gap-4 md:grid-cols-3 md:[perspective:1800px]">
            {aiPractice.map((block, i) => (
              <div
                key={block.title}
                data-reveal
                className={
                  "glass-2 flex flex-col gap-4 rounded-[26px] p-7 md:p-8 " +
                  (i === 0
                    ? "md:[transform:rotateY(6deg)] md:origin-right"
                    : i === 2
                      ? "md:[transform:rotateY(-6deg)] md:origin-left"
                      : "")
                }
              >
                <h3 className="text-2xl font-medium tracking-[-0.025em]">{block.title}</h3>
                <p className="text-[15px] leading-[1.75] text-muted-foreground">{block.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
