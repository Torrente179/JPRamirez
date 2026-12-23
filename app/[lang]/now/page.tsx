import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/page-hero";
import { SectionHeading } from "@/components/section-heading";
import { StatusLabel } from "@/components/status-chip";
import { StudyMap } from "@/components/study-map";
import { studyTopics as topicData } from "@/lib/data/now";
import { projects as projectData } from "@/lib/data/projects";
import { getLang, localePath, localize, pageAlternates } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const copy = {
  title: { en: "Now", es: "Ahora" },
  lede: {
    en: "What I'm learning right now, and the apps I'm building alongside it.",
    es: "Lo que estoy aprendiendo ahora mismo y las apps que voy construyendo a la par.",
  },
  studyMap: { en: "Study map", es: "Mapa de estudio" },
  studyAside: { en: "Seven topics. Pick one to read more.", es: "Siete temas. Elige uno para leer más." },
  building: { en: "Building", es: "Construyendo" },
  allProjects: { en: "All projects", es: "Todos los proyectos" },
};

export async function generateMetadata({ params }: PageProps<"/[lang]/now">): Promise<Metadata> {
  const lang = await getLang(params);
  return {
    title: copy.title[lang],
    description: copy.lede[lang],
    alternates: pageAlternates(lang, "/now"),
  };
}

export default async function NowPage({ params }: PageProps<"/[lang]/now">) {
  const lang = await getLang(params);
  const t = localize(copy, lang);
  const studyTopics = localize(topicData, lang);
  const projects = localize(projectData, lang);

  return (
    <>
      <PageHero
        title={t.title}
        lede={t.lede}
        ambient="/images/ambient/sunset.webp"
      />

      <section className="mx-auto max-w-7xl px-4 sm:px-8">
        <SectionHeading
          title={t.studyMap}
          size="md"
          aside={<p className="meta">{t.studyAside}</p>}
        />
        <div data-reveal>
          <StudyMap topics={studyTopics} />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-28 pb-28 sm:px-8 md:pt-40 md:pb-40">
        <SectionHeading
          title={t.building}
          size="md"
          aside={
            <Link href={localePath(lang, "/projects")} className="btn btn-ghost group">
              {t.allProjects} <span aria-hidden className="arrow">→</span>
            </Link>
          }
        />
        <ul data-reveal className="border-y border-white/14">
          {projects.map((project, i) => (
            <li key={project.slug} className={cn(i > 0 && "border-t border-white/10")}>
              <Link
                href={localePath(lang, `/projects/${project.slug}`)}
                className="group flex flex-wrap items-center gap-x-7 gap-y-1.5 py-6 md:py-7"
              >
                <span className="flex-[1_1_260px] text-[clamp(1.5rem,2.3vw,2.1rem)] leading-[1.15] font-medium tracking-[-0.03em] transition-colors duration-300 group-hover:text-brand">
                  {project.name}
                </span>
                <span className="flex-[2_1_300px] text-base text-muted-foreground">
                  {project.tagline}
                </span>
                <StatusLabel status={project.status} lang={lang} className="w-36" />
                <span aria-hidden className="arrow text-brand max-md:hidden">
                  →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
