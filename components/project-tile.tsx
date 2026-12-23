import Link from "next/link";
import { ProjectMedia } from "@/components/project-media";
import { StatusLabel } from "@/components/status-chip";
import type { Project } from "@/lib/data/projects";
import { type Locale, localePath } from "@/lib/i18n";

/** A smaller project: its picture with the words under it, no card around them. */
export function ProjectTile({ project, lang }: { project: Project; lang: Locale }) {
  return (
    <Link href={localePath(lang, `/projects/${project.slug}`)} className="tile group block">
      <span className="tile-frame block overflow-hidden rounded-[18px]">
        <ProjectMedia project={project} variant="tile" className="tile-media rounded-[18px]" />
      </span>
      <span className="mt-5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 md:max-lg:flex-col">
        <span className="text-[26px] leading-[1.1] font-medium tracking-[-0.03em] transition-colors duration-300 group-hover:text-brand">
          {project.name}
        </span>
        <StatusLabel status={project.status} lang={lang} />
      </span>
      <span className="mt-2 block max-w-[46ch] text-base leading-[1.6] text-muted-foreground">
        {project.tagline}.
      </span>
    </Link>
  );
}
