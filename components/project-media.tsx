import Image from "next/image";
import { ViewTransition } from "react";
import type { Project } from "@/lib/data/projects";
import { cn } from "@/lib/utils";

type Variant = "tile" | "frame" | "hero";

const sizes: Record<Variant, string> = {
  tile: "(min-width: 1280px) 400px, (min-width: 768px) 31vw, 92vw",
  frame: "(min-width: 1280px) 800px, (min-width: 1024px) 60vw, 92vw",
  hero: "(min-width: 1280px) 1260px, 96vw",
};

/**
 * A project's picture. The same `name` is used on Home, Projects and the case
 * study, so the browser morphs it from one to the other during navigation.
 */
export function ProjectMedia({
  project,
  variant,
  preload = false,
  className,
}: {
  project: Project;
  variant: Variant;
  preload?: boolean;
  className?: string;
}) {
  const media = project.media;
  const hero = variant === "hero";

  return (
    <ViewTransition name={`media-${project.slug}`} share="media">
      <div
        className={cn(
          "relative overflow-hidden bg-inset",
          hero ? "rounded-[20px]" : "aspect-[16/10] rounded-[16px]",
          className,
        )}
        style={hero ? { aspectRatio: `${media.width} / ${media.height}` } : undefined}
      >
        <Image
          src={media.src}
          alt={media.alt}
          fill
          sizes={sizes[variant]}
          preload={preload}
          quality={hero ? 85 : 75}
          className="object-cover object-left-top"
        />
      </div>
    </ViewTransition>
  );
}
