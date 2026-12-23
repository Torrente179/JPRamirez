import Link from "next/link";
import { CoverMaker } from "@/components/cover-maker";
import { projects, statusLabels } from "@/lib/data/projects";
import { type Locale, localePath, localize } from "@/lib/i18n";

const copy = {
  read: { en: "How it works", es: "Cómo funciona" },
  tryIt: { en: "Make a cover", es: "Haz una tapa" },
  tryBody: {
    en: "These are four of the site's own covers. Your name is set the way the site sets it, and it stays in your browser.",
    es: "Estas son cuatro de las tapas del sitio. Tu nombre se compone igual que allá y no sale de tu navegador.",
  },
};

/**
 * Efe1:6 on a sheet of paper, the one light surface on the site. On Home it
 * introduces the project; on the case study (`intro={false}`) it is the demo.
 */
export function PlannerScene({ lang, intro = true }: { lang: Locale; intro?: boolean }) {
  const t = localize(copy, lang);
  const project = localize(projects.find((p) => p.slug === "efe16")!, lang);

  return (
    <section aria-labelledby="planner" className="px-2 sm:px-4">
      <div className="paper sheet">
        <div className="maker-words">
          {intro && (
            <p className="flex items-center gap-2 meta text-ink-2">
              <span className="dot bg-ink" />
              {statusLabels[project.status][lang]}
            </p>
          )}
          <h2
            id="planner"
            className="mt-4 text-[clamp(2.75rem,6vw,5.5rem)] leading-[0.95] font-medium tracking-[-0.05em]"
          >
            {intro ? project.name : t.tryIt}
          </h2>
          <p className="mt-6 max-w-[46ch] text-lg leading-[1.65] text-ink-2">
            {intro ? project.summary : t.tryBody}
          </p>
          {intro && (
            <Link href={localePath(lang, `/projects/${project.slug}`)} className="ink-link">
              {t.read} <span aria-hidden className="arrow">→</span>
            </Link>
          )}
        </div>
        <CoverMaker lang={lang} />
      </div>
    </section>
  );
}
