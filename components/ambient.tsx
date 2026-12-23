import { cn } from "@/lib/utils";

// The light is 12% bigger than its box on every side, and the box clips it, so
// the first and last 10% of these gradients are never seen: a fade has to be
// finished by then or the light ends in a hard line.
const masks = {
  /** page and hero lights: full at the top, gone by the bottom */
  bottom: "linear-gradient(to bottom, #000 35%, transparent 89%)",
  /** section lights: soft on both edges so no seam shows */
  both: "linear-gradient(to bottom, transparent 11%, #000 34%, #000 60%, transparent 89%)",
  /** the footer: nothing at the top, full at the bottom of the page */
  top: "linear-gradient(to bottom, transparent 11%, #000 75%)",
} as const;

/**
 * Light from a photograph. The source is a ~40px pre-blurred WebP; the browser
 * upscales it with bilinear filtering, so there is no CSS blur to compute.
 */
export function Ambient({
  src,
  opacity = 0.5,
  className,
  fade = "both",
}: {
  src: string;
  opacity?: number;
  className?: string;
  fade?: keyof typeof masks | false;
}) {
  const mask = fade ? masks[fade] : undefined;
  return (
    <div
      aria-hidden
      className={cn("ambient", className)}
      style={{
        backgroundImage: `url(${src})`,
        opacity,
        maskImage: mask,
        WebkitMaskImage: mask,
      }}
    />
  );
}
