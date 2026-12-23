import type { Metadata } from "next";
import Link from "next/link";
import { Ambient } from "@/components/ambient";
import { AssistantScene } from "@/components/assistant-scene";
import { PageHero } from "@/components/page-hero";
import { PlannerScene } from "@/components/planner-scene";
import { ProjectTile } from "@/components/project-tile";
import { QbankMoment } from "@/components/qbank-moment";
import { SectionHeading } from "@/components/section-heading";
import { statusColor } from "@/components/status-chip";
import {
  clientWork as clientWorkData,
  projects as projectData,
  type ProjectStatus,
} from "@/lib/data/projects";
import { fill, getLang, localePath, localize, pageAlternates } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const copy = {
  title: { en: "Projects", es: "Proyectos" },
  description: {
    en: "QBank, an AI chat for Adam Block Studios, the Efe1:6 planner site, three smaller apps I run, and client work from MemberDev.",
    es: "QBank, un chat de IA para Adam Block Studios, el sitio de agendas Efe1:6, tres apps más pequeñas que mantengo y trabajos para clientes de MemberDev.",
  },
  lede: {
    en: "Four apps I built and still look after, two more I'm building now, and some of my client work at MemberDev.",
    es: "Cuatro apps que desarrollé y sigo manteniendo, dos más que estoy construyendo ahora y parte de mi trabajo para clientes en MemberDev.",
  },
  counts: {
    Production: { en: "{n} live", es: "{n} en producción" },
    "Private beta": { en: "{n} in private beta", es: "{n} en beta privada" },
    "In development": { en: "{n} in development", es: "{n} en desarrollo" },
  } satisfies Record<ProjectStatus, { en: string; es: string }>,
  apps: { en: "Apps I run", es: "Apps que mantengo" },
  caseStudy: { en: "Case study", es: "Caso de estudio" },
  clientWork: { en: "Client work", es: "Trabajo para clientes" },
  clientWorkAside: {
    en: "Jobs I've done for MemberDev clients.",
    es: "Trabajos que hice para clientes de MemberDev.",
  },
};

export async function generateMetadata({ params }: PageProps<"/[lang]/projects">): Promise<Metadata> {
  const lang = await getLang(params);
  return {
    title: copy.title[lang],
    description: copy.description[lang],
    alternates: pageAlternates(lang, "/projects"),
  };
}

export default async function ProjectsPage({ params }: PageProps<"/[lang]/projects">) {
  const lang = await getLang(params);
  const t = localize(copy, lang);
  const projects = localize(projectData, lang);
  const clientWork = localize(clientWorkData, lang);
  const apps = projects.filter((p) => !p.featured);
  const statuses = (Object.keys(t.counts) as ProjectStatus[])
    .map((status) => ({ status, n: projects.filter((p) => p.status === status).length }))
    .filter(({ n }) => n > 0);

  return (
    <>
      <PageHero
        title={t.title}
        lede={t.lede}
        ambient="/images/ambient/clouds.webp"
      >
        {statuses.map(({ status, n }) => (
          <span key={status} className="chip">
            <span className={cn("dot", statusColor[status])} /> {fill(t.counts[status], { n })}
          </span>
        ))}
      </PageHero>

      <QbankMoment lang={lang} />
      <AssistantScene lang={lang} />
      <div className="scene-night-out">
        <PlannerScene lang={lang} />
      </div>

      <section className="mx-auto max-w-7xl px-4 pt-32 sm:px-8 md:pt-48">
        <SectionHeading title={t.apps} size="md" />
        <ul className="grid gap-x-7 gap-y-14 md:grid-cols-3">
          {apps.map((project) => (
            <li key={project.slug} data-reveal>
              <ProjectTile project={project} lang={lang} />
            </li>
          ))}
        </ul>
      </section>

      <section className="relative isolate overflow-clip pt-32 pb-28 md:pt-48 md:pb-40">
        <div className="absolute inset-0 -z-10">
          <Ambient src="/images/ambient/motorcycle.webp" opacity={0.4} />
        </div>
        <div className="mx-auto max-w-7xl px-4 sm:px-8">
          <SectionHeading
            title={t.clientWork}
            size="md"
            aside={
              <p className="max-w-[420px] text-base leading-[1.7] text-muted-foreground">
                {t.clientWorkAside}
              </p>
            }
          />
          <ul className="border-b border-white/14">
            {clientWork.map((work) => (
              <li
                key={work.name}
                data-reveal
                className="grid items-baseline gap-x-12 gap-y-2 border-t border-white/14 py-7 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)_130px] md:py-9"
              >
                <h3 className="text-[clamp(1.5rem,2.3vw,2.1rem)] leading-[1.15] font-medium tracking-[-0.03em]">
                  {work.name}
                </h3>
                <p className="max-w-[56ch] text-base leading-[1.7] text-muted-foreground">
                  {work.description}
                </p>
                {work.slug && (
                  <Link
                    href={localePath(lang, `/projects/${work.slug}`)}
                    className="link w-fit py-1.5 text-base"
                  >
                    {t.caseStudy}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
