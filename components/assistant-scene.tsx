import Link from "next/link";
import { AssistantChat } from "@/components/assistant-chat";
import { Galaxy } from "@/components/galaxy";
import { StatusLabel } from "@/components/status-chip";
import { demoChats } from "@/lib/data/assistant-demo";
import { projects } from "@/lib/data/projects";
import { type Locale, localePath, localize } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const copy = {
  read: { en: "How it works", es: "Cómo funciona" },
  tryIt: { en: "Try a sample", es: "Prueba un ejemplo" },
  tryBody: {
    en: "Pick a question and see how it answers. The numbers point to the lesson each part comes from, and a lesson outside your courses stays locked.",
    es: "Elige una pregunta y mira cómo responde. Los números señalan de qué lección sale cada parte, y una lección que no está en tus cursos aparece bloqueada.",
  },
  note: {
    en: "I wrote this sample for my site. The lessons in it are made up, and nothing you pick is sent anywhere.",
    es: "Escribí este ejemplo para mi sitio. Las lecciones son inventadas y nada de lo que elijas se envía a ningún lado.",
  },
};

/**
 * The assistant under its own sky, with a sample chat to try. On Home it
 * introduces the project; on the case study (`intro={false}`) it is the demo.
 */
export function AssistantScene({ lang, intro = true }: { lang: Locale; intro?: boolean }) {
  const t = localize(copy, lang);
  const project = localize(projects.find((p) => p.slug === "abs-assistant")!, lang);

  return (
    <section
      aria-labelledby="assistant"
      className={cn("relative isolate overflow-clip", intro ? "scene-night" : "scene-night-alone")}
    >
      <Galaxy className="-z-10" />
      <div
        className={cn(
          "mx-auto grid max-w-7xl items-center gap-x-16 gap-y-12 px-4 pt-[300px] pb-24 sm:px-8 lg:py-44 lg:grid-cols-[minmax(0,1fr)_minmax(0,560px)]",
          !intro && "lg:py-32",
        )}
      >
        <div data-reveal className="max-w-[540px]">
          {intro && <StatusLabel status={project.status} lang={lang} />}
          <h2
            id="assistant"
            className="mt-4 text-[clamp(2.75rem,6vw,5.5rem)] leading-[0.95] font-medium tracking-[-0.05em]"
          >
            {intro ? project.name : t.tryIt}
          </h2>
          <p className="mt-6 text-lg leading-[1.65] text-muted-foreground md:text-xl">
            {intro ? project.summary : t.tryBody}
          </p>
          {intro && (
            <Link
              href={localePath(lang, `/projects/${project.slug}`)}
              className="btn btn-light mt-8"
            >
              {t.read} <span aria-hidden className="arrow">→</span>
            </Link>
          )}
        </div>
        <div data-reveal>
          <AssistantChat chats={localize(demoChats, lang)} lang={lang} />
          <p className="mt-4 max-w-[60ch] px-2 text-sm leading-[1.6] text-subtle">{t.note}</p>
        </div>
      </div>
    </section>
  );
}
