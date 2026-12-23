"use client";

import { Fraunces, Ibarra_Real_Nova, Kalnia } from "next/font/google";
import Image from "next/image";
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
} from "react";
import {
  plannerCovers,
  plannerPageHeader,
  plannerPages,
  sampleName,
  type PlannerCover,
} from "@/lib/data/planner-demo";
import { fill, type Locale, localize } from "@/lib/i18n";
import { cn } from "@/lib/utils";

// The typefaces Efe1:6 uses on these covers. Not preloaded: the browser only
// fetches the one on the cover being shown.
const kalnia = Kalnia({ subsets: ["latin"], display: "swap", preload: false });
const fraunces = Fraunces({ subsets: ["latin"], display: "swap", preload: false });
const ibarra = Ibarra_Real_Nova({ subsets: ["latin"], display: "swap", preload: false });
const fonts: Record<PlannerCover["text"]["font"], string> = {
  kalnia: kalnia.style.fontFamily,
  fraunces: fraunces.style.fontFamily,
  ibarra: ibarra.style.fontFamily,
};

const copy = {
  name: { en: "Put your name on it", es: "Ponle tu nombre" },
  placeholder: { en: "Your name", es: "Tu nombre" },
  covers: { en: "Cover", es: "Tapa" },
  open: { en: "Open it", es: "Ábrela" },
  close: { en: "Close it", es: "Ciérrala" },
  drag: { en: "Drag to turn it", es: "Arrastra para girarla" },
  book: {
    en: "Planner with the {cover} cover and the name {name}",
    es: "Agenda con la tapa {cover} y el nombre {name}",
  },
};

const NAME_LENGTH = 18;
/** resting pose in degrees, closed and open */
const REST = { closed: { rx: 10, ry: -31 }, open: { rx: 16, ry: -7 } };
const TURN_PER_PIXEL = 0.35;
const LIMIT = { rx: 24, ry: 62 };

const clamp = (value: number, limit: number) => Math.max(-limit, Math.min(limit, value));

/** useLayoutEffect warns while rendering on the server; there it has nothing to measure */
const useMeasure = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * A planner in CSS 3D with the visitor's name on the cover. The covers are
 * Efe1:6's own art; the name is live text set the way the app sets it, and it
 * shrinks to fit the way it does there. The name stays in the browser.
 */
export function CoverMaker({ lang }: { lang: Locale }) {
  const t = localize(copy, lang);
  const field = useId();
  const [typed, setTyped] = useState("");
  const [cover, setCover] = useState(plannerCovers[0]);
  const [open, setOpen] = useState(false);
  const book = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const grab = useRef<{ x: number; y: number } | null>(null);

  const name = typed.trim() || sampleName;
  const rest = open ? REST.open : REST.closed;
  const { text } = cover;

  // Fit the name to the cover's text box, again once its typeface has loaded.
  useMeasure(() => {
    const el = label.current;
    const face = el?.parentElement;
    if (!el || !face) return;
    let current = true;
    const fit = () => {
      if (!current) return;
      el.style.fontSize = `${text.size * 100}cqw`;
      const share = el.offsetWidth / face.offsetWidth;
      const size = share > text.width ? (text.size * text.width) / share : text.size;
      el.style.fontSize = `${size * 100}cqw`;
    };
    fit();
    document.fonts.load(`${text.weight} 40px ${fonts[text.font]}`, name).then(fit, () => {});
    return () => {
      current = false;
    };
  }, [name, text]);

  const pose = (rx: number, ry: number) => {
    book.current?.style.setProperty("--rx", rx.toFixed(1));
    book.current?.style.setProperty("--ry", ry.toFixed(1));
  };
  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    grab.current = { x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
    book.current?.classList.add("book-held");
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!grab.current) return;
    pose(
      clamp(rest.rx - (e.clientY - grab.current.y) * TURN_PER_PIXEL * 0.5, LIMIT.rx),
      clamp(rest.ry + (e.clientX - grab.current.x) * TURN_PER_PIXEL, LIMIT.ry),
    );
  };
  const onRelease = () => {
    if (!grab.current) return;
    grab.current = null;
    book.current?.classList.remove("book-held");
    pose(rest.rx, rest.ry);
  };

  return (
    <div className="maker">
      <div
        className="book-stage"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onRelease}
        onPointerCancel={onRelease}
      >
        <div
          ref={book}
          role="img"
          aria-label={fill(t.book, { cover: cover.name, name })}
          className={cn("book", open && "book-open")}
          style={
            { "--cover": cover.color, "--rx": rest.rx, "--ry": rest.ry } as CSSProperties
          }
        >
          <div className="book-shadow" />
          <div className="book-back" />
          <div className="book-spine" />
          <div className="book-edge book-edge-right" />
          <div className="book-edge book-edge-bottom" />
          <div className="book-edge book-edge-top" />
          <div className="book-ribbon" />
          <div className="book-page">
            <Image src={plannerPages.right} alt="" fill sizes="340px" draggable={false} />
            <span className="book-page-name">
              {plannerPageHeader} {name}
            </span>
          </div>
          <div className="book-cover">
            <div className="book-front">
              <Image
                key={cover.id}
                src={cover.src}
                alt=""
                fill
                sizes="(min-width: 1024px) 400px, 62vw"
                draggable={false}
              />
              <span
                ref={label}
                className="foil"
                style={{
                  fontFamily: fonts[text.font],
                  fontWeight: text.weight,
                  fontSize: `${text.size * 100}cqw`,
                  letterSpacing: `${text.spacing}em`,
                  // letter-spacing also trails the last letter; pull it back to centre
                  marginLeft: `${text.spacing / 2}em`,
                  top: `${text.y * 100}%`,
                  textTransform: text.uppercase ? "uppercase" : undefined,
                }}
              >
                {name}
              </span>
              <span className="book-sheen" />
            </div>
            <div className="book-inside">
              <Image src={plannerPages.left} alt="" fill sizes="340px" draggable={false} />
            </div>
          </div>
        </div>
      </div>

      <div className="maker-controls">
        <label htmlFor={field} className="block text-[15px] font-medium">
          {t.name}
        </label>
        <input
          id={field}
          value={typed}
          onChange={(e) => {
            setTyped(e.target.value);
            setOpen(false);
          }}
          placeholder={t.placeholder}
          maxLength={NAME_LENGTH}
          autoComplete="off"
          spellCheck={false}
          className="maker-input"
        />

        <div role="group" aria-label={t.covers} className="mt-6 flex flex-wrap gap-2">
          {plannerCovers.map((option) => {
            const on = option.id === cover.id;
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={on}
                onClick={() => {
                  setCover(option);
                  setOpen(false);
                }}
                className={cn("maker-swatch", on && "maker-swatch-on")}
              >
                <span aria-hidden style={{ background: option.color }} />
                {option.name}
              </button>
            );
          })}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2">
          <button
            type="button"
            aria-pressed={open}
            onClick={() => setOpen(!open)}
            className="btn btn-ink"
          >
            {open ? t.close : t.open}
          </button>
          <span className="text-[15px] text-ink-2">{t.drag}</span>
        </div>
      </div>
    </div>
  );
}
