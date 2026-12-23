import Link from "next/link";
import { Ambient } from "@/components/ambient";
import { ProjectMedia } from "@/components/project-media";
import { qbankMoment } from "@/lib/data/qbank-moment";
import { projects } from "@/lib/data/projects";
import { type Locale, localePath, localize } from "@/lib/i18n";

const copy = {
  open: { en: "See every screen", es: "Ver todas las pantallas" },
  read: { en: "How I built it", es: "Cómo lo hice" },
};

/**
 * Projects, first of the three scenes: one number the width of the page, with
 * QBank in front of it the way Home's portrait stands in front of the surname.
 */
export function QbankMoment({ lang }: { lang: Locale }) {
  const t = localize(copy, lang);
  const moment = localize(qbankMoment, lang);
  const project = localize(projects.find((p) => p.slug === "qbank")!, lang);
  const page = localePath(lang, `/projects/${project.slug}`);

  return (
    <section
      aria-labelledby="qbank"
      className="relative isolate overflow-clip pt-28 pb-28 md:pt-44 md:pb-44"
    >
      <div className="absolute inset-0 -z-10">
        <Ambient src="/images/ambient/dusk.webp" opacity={0.72} />
      </div>

      <p aria-hidden className="moment-figure" data-reveal>
        {moment.figure}
      </p>

      <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
        <div className="moment-grid">
          <div className="moment-words" data-reveal>
            <h2
              id="qbank"
              className="text-[clamp(1.7rem,2.7vw,2.6rem)] leading-[1.12] font-medium tracking-[-0.035em]"
            >
              <span className="sr-only">{moment.figure} </span>
              {moment.caption}
            </h2>
            <p className="mt-5 max-w-[52ch] text-[17px] leading-[1.7] text-muted-foreground">
              {moment.body}
            </p>
            <div className="mt-8 flex flex-wrap gap-2.5">
              <Link href={`${page}#screens`} className="btn btn-brand">
                {t.open} <span aria-hidden className="arrow">→</span>
              </Link>
              <Link href={page} className="btn btn-ghost">
                {t.read}
              </Link>
            </div>
          </div>

          <Link
            href={page}
            tabIndex={-1}
            aria-hidden
            className="moment-shot"
          >
            <span className="moment-frame block" data-reveal>
              <ProjectMedia project={project} variant="frame" />
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
