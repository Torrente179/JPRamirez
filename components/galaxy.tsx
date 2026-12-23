"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

/**
 * The night sky behind the assistant: a spiral galaxy and a few field stars.
 * Each canvas is painted once, just before it scrolls into view. After that
 * the only movement is a slow CSS rotation, so nothing runs per frame.
 */

const DISC = 1500; // canvas pixels; CSS sizes it
const SKY = { width: 1800, height: 1100 };
const ARM_STARS = 11000;
const FIELD_STARS = 420;
const ARMS = 2;
/** radians an arm turns while it goes from the core to the rim */
const ARM_TURN = 5.4;

/** Small seeded generator, so the sky is the same on every visit. */
function seeded(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

const bell = (random: () => number) => random() + random() + random() - 1.5;

function glow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  rgb: string,
  alpha: number,
) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, `rgba(${rgb},${alpha})`);
  g.addColorStop(0.35, `rgba(${rgb},${alpha * 0.38})`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

function paintDisc(ctx: CanvasRenderingContext2D) {
  const random = seeded(16);
  const center = DISC / 2;
  const rim = center * 0.96;
  ctx.globalCompositeOperation = "lighter";

  const onArm = (along: number, spread: number) => {
    const arm = Math.floor(random() * ARMS);
    const radius = rim * (0.07 + 0.93 * along);
    const angle =
      (arm * Math.PI * 2) / ARMS + ARM_TURN * Math.pow(along, 0.62) + bell(random) * spread;
    const r = radius + bell(random) * rim * 0.05;
    return { x: center + Math.cos(angle) * r, y: center + Math.sin(angle) * r };
  };

  // gas: wide faint puffs that join the stars into arms
  for (let i = 0; i < 260; i++) {
    const along = Math.pow(random(), 0.9);
    const { x, y } = onArm(along, 0.16);
    const rgb = along < 0.25 ? "255,214,170" : random() < 0.16 ? "255,130,150" : "120,150,235";
    glow(ctx, x, y, rim * (0.06 + random() * 0.09), rgb, 0.05 * (1.15 - along));
  }

  for (let i = 0; i < ARM_STARS; i++) {
    const along = Math.pow(random(), 0.8);
    const { x, y } = onArm(along, 0.2 + random() * 0.34);
    const warm = random() > 0.35 + along;
    const rgb = warm ? "255,226,190" : random() < 0.05 ? "255,170,160" : "196,212,255";
    const size = random() < 0.985 ? 0.7 + random() * 1.1 : 2 + random() * 1.6;
    ctx.fillStyle = `rgba(${rgb},${(0.25 + random() * 0.65) * (1.1 - along * 0.55)})`;
    ctx.fillRect(x, y, size, size);
    if (size > 2.6) glow(ctx, x, y, size * 5, rgb, 0.35);
  }

  glow(ctx, center, center, rim * 0.42, "255,205,150", 0.34);
  glow(ctx, center, center, rim * 0.17, "255,232,205", 0.85);
}

function paintSky(ctx: CanvasRenderingContext2D) {
  const random = seeded(27);
  for (let i = 0; i < FIELD_STARS; i++) {
    const x = random() * SKY.width;
    const y = random() * SKY.height;
    const size = 0.6 + Math.pow(random(), 6) * 2.2;
    ctx.fillStyle = `rgba(226,230,255,${0.2 + random() * 0.6})`;
    ctx.fillRect(x, y, size, size);
  }
}

export function Galaxy({ className }: { className?: string }) {
  const sky = useRef<HTMLCanvasElement>(null);
  const disc = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!sky.current || !disc.current) return;
    const watcher = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        watcher.disconnect();
        const skyContext = sky.current?.getContext("2d");
        const discContext = disc.current?.getContext("2d");
        if (skyContext) paintSky(skyContext);
        if (discContext) paintDisc(discContext);
      },
      { rootMargin: "800px" },
    );
    watcher.observe(sky.current);
    return () => watcher.disconnect();
  }, []);

  return (
    <div aria-hidden className={cn("galaxy", className)}>
      <canvas ref={sky} width={SKY.width} height={SKY.height} className="galaxy-sky" />
      <div className="galaxy-tilt">
        <canvas ref={disc} width={DISC} height={DISC} className="galaxy-disc" />
      </div>
    </div>
  );
}
