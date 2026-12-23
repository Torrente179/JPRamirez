import type { Metadata } from "next";
import Link from "next/link";
import { Ambient } from "@/components/ambient";
import { PageHero } from "@/components/page-hero";
import { ProjectMedia } from "@/components/project-media";
import { ProjectTile } from "@/components/project-tile";
import { SectionHeading } from "@/components/section-heading";
import { StatusLabel, statusColor } from "@/components/status-chip";
import {
  clientWork as clientWorkData,
  projectHost,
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
  list: { en: "My projects", es: "Mis proyectos" },
  apps: { en: "Apps I run", es: "Apps que mantengo" },
  caseStudyOf: { en: "{name} case study", es: "Caso de estudio de {name}" },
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
  const featured = projects.filter((p) => p.featured);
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

      <section aria-label={t.list} className="mx-auto flex max-w-7xl flex-col gap-24 px-4 pt-6 sm:px-8 md:gap-36">
        {featured.map((project, i) => (
          <article
            key={project.slug}
            className={cn(
              "grid items-center gap-x-16 gap-y-8 [perspective:1800px] lg:grid-cols-[minmax(0,8fr)_minmax(0,5fr)]",
              i % 2 === 1 && "lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)]",
            )}
          >
            <Link
              href={localePath(lang, `/projects/${project.slug}`)}
              aria-label={fill(t.caseStudyOf, { name: project.name })}
              data-reveal
              className={cn(
                "glass-2 block min-w-0 rounded-[26px] p-2.5 transition-transform duration-700 ease-[var(--ease)] lg:hover:[transform:rotateY(0deg)]",
                i % 2 === 0
                  ? "lg:[transform:rotateY(7deg)] lg:origin-right"
                  : "lg:order-last lg:[transform:rotateY(-7deg)] lg:origin-left",
              )}
            >
              <ProjectMedia project={project} variant="frame" preload={i === 0} />
            </Link>

            <div data-reveal className="min-w-0">
              <StatusLabel status={project.status} lang={lang} />
              <h2 className="mt-4 text-[clamp(2.6rem,4.6vw,4.25rem)] leading-none font-medium tracking-[-0.04em]">
                {project.name}
              </h2>
              <p className="mt-3 text-[19px] leading-[1.45]">{project.tagline}.</p>
              <p className="mt-3 text-base leading-[1.7] text-muted-foreground">{project.summary}</p>
              <p className="mt-4 meta">{project.stack.slice(0, 6).join(" · ")}</p>
              <div className="mt-7 flex flex-wrap gap-2.5">
                <Link
                  href={localePath(lang, `/projects/${project.slug}`)}
                  className="btn btn-brand group"
                >
                  {t.caseStudy} <span aria-hidden className="arrow">→</span>
                </Link>
                {project.link && (
                  <a
                    href={project.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-ghost"
                  >
                    {project.linkLabel ?? projectHost(project.link)} ↗
                  </a>
                )}
              </div>
            </div>
          </article>
        ))}
      </section>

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
