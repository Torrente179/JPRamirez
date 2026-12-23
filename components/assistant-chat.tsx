"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Lock, Play } from "lucide-react";
import type { DemoChat } from "@/lib/data/assistant-demo";
import { fill, type Locale, localize } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const copy = {
  label: { en: "Sample chat with the assistant", es: "Chat de ejemplo con el asistente" },
  searching: { en: "Looking through the lessons", es: "Buscando en las lecciones" },
  you: { en: "You asked:", es: "Preguntaste:" },
  source: { en: "Source {n}", es: "Fuente {n}" },
  opensAt: { en: "Opens at {at}", es: "Se abre en {at}" },
  locked: { en: "Not in your courses", es: "No está en tus cursos" },
  noSources: { en: "No lesson used", es: "No se usó ninguna lección" },
  ask: { en: "Pick a question", es: "Elige una pregunta" },
};

/** seconds before the answer starts, and between one word and the next */
const THINKING = 0.9;
const WORD = 0.028;

const delay = (seconds: number) => ({ "--d": `${seconds.toFixed(3)}s` }) as CSSProperties;

/**
 * A scripted chat: three questions with their answers already on the page.
 * Picking one replays it word by word in CSS, so there is no request, no key
 * and nothing to leak. All three sit in the same grid cell, so the panel
 * keeps the height of the longest one.
 */
export function AssistantChat({ chats, lang }: { chats: DemoChat[]; lang: Locale }) {
  const t = localize(copy, lang);
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(chats[0].id);
  /** 0 until the chat is first seen; a new value replays the animation */
  const [run, setRun] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);

  useEffect(() => {
    if (!root.current) return;
    const watcher = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        watcher.disconnect();
        setRun((n) => n || 1);
      },
      { threshold: 0.2 },
    );
    watcher.observe(root.current);
    return () => watcher.disconnect();
  }, []);

  const ask = (id: string) => {
    setActive(id);
    setPicked(null);
    setRun((n) => n + 1);
  };

  return (
    <div ref={root} role="group" aria-label={t.label} className="chat">
      <div className="mb-7 border-b border-white/10 pb-6">
        <p className="meta">{t.ask}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {chats.map((chat) => (
            <button
              key={chat.id}
              type="button"
              aria-pressed={chat.id === active}
              onClick={() => ask(chat.id)}
              className={cn(
                "min-h-11 rounded-full border px-4 py-2 text-left text-[15px] leading-[1.3] transition-colors duration-300",
                chat.id === active
                  ? "border-brand/60 bg-brand/14 text-foreground"
                  : "border-white/16 text-muted-foreground hover:border-white/35 hover:text-foreground",
              )}
            >
              {chat.question}
            </button>
          ))}
        </div>
      </div>

      <div className="grid" aria-live="polite">
        {chats.map((chat) => {
          const on = chat.id === active;
          return (
            <Conversation
              key={on ? `${chat.id}-${run}` : chat.id}
              chat={chat}
              playing={on && run > 0}
              hidden={!on}
              picked={on ? picked : null}
              onPick={setPicked}
              t={t}
            />
          );
        })}
      </div>
    </div>
  );
}

function Word({ at, children }: { at: number; children: ReactNode }) {
  return (
    <span className="chat-word" style={delay(THINKING + at * WORD)}>
      {children}
    </span>
  );
}

function Conversation({
  chat,
  playing,
  hidden,
  picked,
  onPick,
  t,
}: {
  chat: DemoChat;
  playing: boolean;
  hidden: boolean;
  picked: number | null;
  onPick: (source: number | null) => void;
  t: Record<keyof typeof copy, string>;
}) {
  // where each sentence starts in the answer's running word count
  const words = chat.answer.map((part) => part.text.split(" "));
  const starts = words.map((_, i) => words.slice(0, i).reduce((n, w) => n + w.length, 0));
  const total = words.reduce((n, w) => n + w.length, 0);
  const end = THINKING + total * WORD;

  return (
    <div
      className={cn("chat-turn", playing && "chat-playing", hidden && "invisible")}
      aria-hidden={hidden || undefined}
    >
      <p className="chat-question">
        <span className="sr-only">{t.you} </span>
        {chat.question}
      </p>
      <p className="chat-status meta" aria-hidden>
        {t.searching}
      </p>

      <div className="mt-6 flex flex-col gap-3.5 text-[17px] leading-[1.7]">
        {chat.answer.map((part, i) => (
          <p key={part.text}>
            {words[i].slice(0, -1).map((word, w) => (
              <Word key={`${w}-${word}`} at={starts[i] + w}>
                {word}{" "}
              </Word>
            ))}
            {/* the number stays on the line of the word it belongs to */}
            <span className="whitespace-nowrap">
              <Word at={starts[i] + words[i].length - 1}>{words[i].at(-1)} </Word>
              {part.source && (
                <button
                  type="button"
                  aria-label={fill(t.source, { n: part.source })}
                  aria-pressed={picked === part.source}
                  onClick={() => onPick(picked === part.source ? null : (part.source ?? null))}
                  className={cn("chat-cite chat-word", picked === part.source && "chat-cite-on")}
                  style={delay(THINKING + (starts[i] + words[i].length) * WORD)}
                >
                  {part.source}
                </button>
              )}
            </span>
          </p>
        ))}
      </div>

      {chat.sources.length > 0 ? (
        <ol className="mt-6 flex flex-col">
          {chat.sources.map((source, i) => (
            <li
              key={source.title}
              className={cn("chat-source", picked === i + 1 && "chat-source-on")}
              style={delay(end + 0.15 + i * 0.12)}
            >
              <span aria-hidden className="chat-thumb">
                {source.locked ? <Lock size={15} /> : <Play size={15} fill="currentColor" />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] leading-[1.4] font-medium">{source.title}</span>
                <span className="mt-1 block meta">
                  {source.locked ? t.locked : fill(t.opensAt, { at: source.at })}
                </span>
                {!source.locked && (
                  <span aria-hidden className="chat-timeline">
                    <span style={{ left: `${source.progress * 100}%` }} />
                  </span>
                )}
              </span>
              <span className="meta" aria-hidden>
                {i + 1}
              </span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="chat-source meta" style={delay(end + 0.15)}>
          {t.noSources}
        </p>
      )}
    </div>
  );
}
