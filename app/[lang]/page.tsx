import type { Metadata } from "next";
import Link from "next/link";
import { Ambient } from "@/components/ambient";
import { AssistantScene } from "@/components/assistant-scene";
import { Hero } from "@/components/hero";
import { PlannerScene } from "@/components/planner-scene";
import { ProjectTile } from "@/components/project-tile";
import { QbankMoment } from "@/components/qbank-moment";
import { SectionHeading } from "@/components/section-heading";
import { projects as projectData } from "@/lib/data/projects";
import { highlights as highlightData, roles as roleData } from "@/lib/data/experience";
import { getLang, localePath, localize, pageAlternates } from "@/lib/i18n";

const copy = {
  apps: { en: "Apps I run", es: "Apps que mantengo" },
  allProjects: { en: "All projects", es: "Todos los proyectos" },
  experience: { en: "Experience", es: "Experiencia" },
  experienceBody: {
    en: "Since 2023 I've worked with MemberDev, where I look after WordPress membership sites and build the AI chat on them. Before that I was at Cloudways, part of DigitalOcean, and at Hostinger.",
    es: "Desde 2023 trabajo con MemberDev, donde me encargo de sitios de membresía en WordPress y desarrollo su chat de IA. Antes estuve en Cloudways, que es parte de DigitalOcean, y en Hostinger.",
  },
  fullExperience: { en: "Full experience", es: "Experiencia completa" },
};

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const lang = await getLang(params);
  return { alternates: pageAlternates(lang, "/") };
}

export default async function Home({ params }: PageProps<"/[lang]">) {
  const lang = await getLang(params);
  const t = localize(copy, lang);
  const apps = localize(projectData, lang).filter((p) => !p.featured);
  const roles = localize(roleData, lang);
  const highlights = localize(highlightData, lang);

  return (
    <>
      <Hero lang={lang} />
      <QbankMoment lang={lang} />
      <AssistantScene lang={lang} />
      <div className="scene-night-out">
        <PlannerScene lang={lang} />
      </div>

      <section className="mx-auto max-w-7xl px-4 pt-28 sm:px-8 md:pt-44">
        <SectionHeading
          title={t.apps}
          aside={
            <Link href={localePath(lang, "/projects")} className="btn btn-ghost group">
              {t.allProjects} <span aria-hidden className="arrow">→</span>
            </Link>
          }
        />
        <ul className="grid gap-x-7 gap-y-14 md:grid-cols-3">
          {apps.map((project) => (
            <li key={project.slug} data-reveal>
              <ProjectTile project={project} lang={lang} />
            </li>
          ))}
        </ul>
      </section>

      <section className="relative isolate overflow-clip pt-28 pb-28 md:pt-48 md:pb-44">
        <div className="absolute inset-0 -z-10">
          <Ambient src="/images/ambient/stone.webp" opacity={0.3} />
        </div>
        <div className="mx-auto max-w-7xl px-4 sm:px-8">
          <div className="grid gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
            <div data-reveal>
              <h2 className="text-[clamp(2.4rem,5vw,4.5rem)] leading-none font-medium tracking-[-0.045em]">
                {t.experience}
              </h2>
              <p className="mt-6 max-w-[46ch] text-[17px] leading-[1.75] text-muted-foreground">
                {t.experienceBody}
              </p>
              <Link href={localePath(lang, "/experience")} className="btn btn-ghost group mt-8">
                {t.fullExperience} <span aria-hidden className="arrow">→</span>
              </Link>
            </div>

            <ol>
              {roles.map((role) => (
                <li key={role.slug} data-reveal className="border-t border-white/16">
                  <Link
                    href={`${localePath(lang, "/experience")}#${role.slug}`}
                    className="group flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1 py-6 md:py-8"
                  >
                    <span className="text-[clamp(1.9rem,3.6vw,3.25rem)] leading-[1.05] font-medium tracking-[-0.04em] transition-colors duration-300 group-hover:text-brand">
                      {role.company}
                    </span>
                    <span className="meta text-[13px] max-sm:order-1 max-sm:w-full">{role.period}</span>
                    <span className="w-full text-base text-muted-foreground">{role.title}</span>
                  </Link>
                </li>
              ))}
            </ol>
          </div>

          <dl className="mt-16 grid grid-cols-1 gap-y-8 border-t border-white/16 pt-9 sm:grid-cols-3 md:mt-24 md:pt-12">
            {highlights.map((h) => (
              <div key={h.label} data-reveal className="flex flex-col-reverse justify-end">
                <dt className="mt-3 text-base text-muted-foreground">{h.label}</dt>
                <dd className="nums text-[clamp(3rem,6.4vw,5.75rem)] leading-[0.9] font-medium tracking-[-0.055em]">
                  {h.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </>
  );
}
