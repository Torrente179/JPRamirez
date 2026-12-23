import Link from "next/link";
import { RideStage } from "@/components/ride-stage";
import { rideSigns, rideStops } from "@/lib/data/ride";
import { type Locale, localePath, localize } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** A picture of one stop, drawn from the 3D scene by scripts/ride-stills.mjs. */
function Still({ id, className }: { id: string; className?: string }) {
  return (
    <picture className={className}>
      <source media="(max-aspect-ratio: 1/1)" srcSet={`/images/ride/${id}-tall.webp`} />
      {/* already sized and compressed, and next/image has no art direction */}
      <img src={`/images/ride/${id}.webp`} alt="" loading="lazy" decoding="async" />
    </picture>
  );
}

/**
 * Home's second half: a motorcycle ride along the coast to Málaga, from the
 * hero's sunset into the night. Scrolling is the throttle, and each road sign
 * is a stop in JP's work. The words are a plain list; the road behind them is
 * decoration. With reduced motion, or without WebGL, every stop is a picture.
 */
export function Ride({ lang }: { lang: Locale }) {
  const stops = localize(rideStops, lang);

  return (
    <section aria-labelledby="ride" data-ride className="ride">
      <RideStage signs={rideSigns}>
        <Still id={stops[0].id} className="ride-poster" />
      </RideStage>

      <ol className="ride-words">
        {stops.map((stop, i) => {
          const Title = i === 0 ? "h2" : "h3";
          return (
            <li key={stop.id} data-stop className="ride-stop">
              <Still id={stop.id} className="ride-still" />
              <div className="ride-text">
                {stop.period && <p className="meta mb-3 text-[13px] text-foreground">{stop.period}</p>}
                <Title
                  id={i === 0 ? "ride" : undefined}
                  className="text-[clamp(2.5rem,4.8vw,4.5rem)] leading-[0.98] font-medium tracking-[-0.045em] text-balance"
                >
                  {stop.title}
                </Title>
                <p className="mt-4 max-w-[44ch] text-[17px] leading-[1.65] text-foreground/88 md:text-lg">{stop.body}</p>
                {stop.link && (
                  <Link
                    href={localePath(lang, stop.link.href)}
                    className={cn("btn group mt-6", stop.link.primary ? "btn-brand" : "btn-ghost")}
                  >
                    {stop.link.label} <span aria-hidden className="arrow">→</span>
                  </Link>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
