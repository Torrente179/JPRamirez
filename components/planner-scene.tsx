import Link from "next/link";
import { CoverMaker } from "@/components/cover-maker";
import { projects, statusLabels } from "@/lib/data/projects";
import { type Locale, localePath, localize } from "@/lib/i18n";

const copy = {
  read: { en: "How it works", es: "Cómo funciona" },
};

/**
 * Efe1:6 on a sheet of paper, the one light surface on the site, with a cover
 * that takes the visitor's name. Its case study links here.
 */
export function PlannerScene({ lang }: { lang: Locale }) {
  const t = localize(copy, lang);
  const project = localize(projects.find((p) => p.slug === "efe16")!, lang);

  return (
    <section aria-labelledby="planner" className="px-2 sm:px-4">
      <div className="paper sheet">
        <div className="maker-words">
          <p className="flex items-center gap-2 meta text-ink-2">
            <span className="dot bg-ink" />
            {statusLabels[project.status][lang]}
          </p>
          <h2
            id="planner"
            className="mt-4 text-[clamp(2.75rem,6vw,5.5rem)] leading-[0.95] font-medium tracking-[-0.05em]"
          >
            {project.name}
          </h2>
          <p className="mt-6 max-w-[46ch] text-lg leading-[1.65] text-ink-2">
            {project.summary}
          </p>
          <Link href={localePath(lang, `/projects/${project.slug}`)} className="ink-link">
            {t.read} <span aria-hidden className="arrow">→</span>
          </Link>
        </div>
        <div id="try-planner" className="min-w-0 scroll-mt-28">
          <CoverMaker lang={lang} />
        </div>
      </div>
    </section>
  );
}
