import Link from "next/link";
import { AssistantChat } from "@/components/assistant-chat";
import { Galaxy } from "@/components/galaxy";
import { StatusLabel } from "@/components/status-chip";
import { demoChats } from "@/lib/data/assistant-demo";
import { projects } from "@/lib/data/projects";
import { type Locale, localePath, localize } from "@/lib/i18n";

const copy = {
  read: { en: "How it works", es: "Cómo funciona" },
  note: {
    en: "I wrote this sample for my site. The lessons in it are made up, and nothing you pick is sent anywhere.",
    es: "Escribí este ejemplo para mi sitio. Las lecciones son inventadas y nada de lo que elijas se envía a ningún lado.",
  },
};

/** The assistant under its own sky, with a sample chat to try. Its case study links here. */
export function AssistantScene({ lang }: { lang: Locale }) {
  const t = localize(copy, lang);
  const project = localize(projects.find((p) => p.slug === "abs-assistant")!, lang);

  return (
    <section
      aria-labelledby="assistant"
      className="scene-night relative isolate overflow-clip"
    >
      <Galaxy className="-z-10" />
      <div
        className="mx-auto grid max-w-7xl items-center gap-x-16 gap-y-12 px-4 pt-[300px] pb-24 sm:px-8 lg:py-44 lg:grid-cols-[minmax(0,1fr)_minmax(0,560px)]"
      >
        <div data-reveal className="max-w-[540px]">
          <StatusLabel status={project.status} lang={lang} />
          <h2
            id="assistant"
            className="mt-4 text-[clamp(2.75rem,6vw,5.5rem)] leading-[0.95] font-medium tracking-[-0.05em]"
          >
            {project.name}
          </h2>
          <p className="mt-6 text-lg leading-[1.65] text-muted-foreground md:text-xl">
            {project.summary}
          </p>
          <Link href={localePath(lang, `/projects/${project.slug}`)} className="btn btn-light mt-8">
            {t.read} <span aria-hidden className="arrow">→</span>
          </Link>
        </div>
        <div id="try-assistant" data-reveal className="scroll-mt-28">
          <AssistantChat chats={localize(demoChats, lang)} lang={lang} />
          <p className="mt-4 max-w-[60ch] px-2 text-sm leading-[1.6] text-subtle">{t.note}</p>
        </div>
      </div>
    </section>
  );
}
