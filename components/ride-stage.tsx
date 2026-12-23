"use client";

import { useEffect, useRef, type ReactNode } from "react";
import type { Ride, RideSign } from "@/components/ride/scene";
import { clamp01, RIDE, smooth } from "@/components/ride/road";

/** How far before a sign the bike is when that stop's words are settled. */
const GAP = 23;
const GAP_PHONE = 27;
/** The words rest this far above the bottom of the screen; `.ride-text` uses the same number. */
const REST = 0.13;
const REST_PHONE = 0.17;
/** Lowest resolution on a slow device; under this the signs can't be read. */
const FLOOR = 0.9;

type Stop = { top: number; bottom: number; text: HTMLElement; height: number };

/** Slow at both ends, so the bike eases off at every sign without stopping. */
const ease = (t: number) => t * 0.16 + t * t * t * (t * (t * 6 - 15) + 10) * 0.84;

/** Resolves when the page has loaded and the browser has a free moment. */
async function settled() {
  if (document.readyState !== "complete") {
    await new Promise((done) => window.addEventListener("load", done, { once: true }));
  }
  await new Promise<unknown>((done) =>
    "requestIdleCallback" in window ? requestIdleCallback(done, { timeout: 1500 }) : setTimeout(done, 300),
  );
}

/**
 * The sticky stage behind the words. It turns the scroll position into metres
 * of road, fades each stop's words in and out, and draws the 3D scene, which is
 * only downloaded once the top of the page has finished loading.
 */
export function RideStage({ signs, children }: { signs: RideSign[]; children: ReactNode }) {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const box = stage.current!;
    const screen = canvas.current!;
    const section = box.closest<HTMLElement>("[data-ride]")!;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (calm.matches) return;

    let ride: Ride | undefined;
    let gone = false;
    let frame = 0;
    let last = 0;
    let clock = 0;
    let at: number | undefined; // metres travelled, following the scroll with a little weight
    let look = 0;
    let pointer = 0;
    let odd = false;

    /* ---------- scroll to metres ---------- */

    let stops: Stop[] = [];
    let marks: { scroll: number; u: number }[] = []; // scroll is measured from the top of the section
    let view = 1;
    let rest = 0;

    function measure() {
      const top = section.getBoundingClientRect().top;
      view = window.innerHeight;
      const phone = window.innerWidth < 768;
      const gap = phone ? GAP_PHONE : GAP;
      rest = view * (phone ? REST_PHONE : REST);
      stops = [...section.querySelectorAll<HTMLElement>("[data-stop]")].map((el) => {
        const text = el.querySelector<HTMLElement>(".ride-text")!;
        const r = el.getBoundingClientRect();
        const space = parseFloat(getComputedStyle(el).paddingTop);
        return { top: r.top - top + space, bottom: r.bottom - top, text, height: text.offsetHeight };
      });
      const settled = stops.map((s) => {
        const from = s.top + s.height - (view - rest);
        const to = s.bottom - (view - rest);
        return from + (to - from) * 0.55;
      });
      marks = [
        { scroll: -view, u: -20 },
        { scroll: settled[0], u: 50 },
        ...signs.map((sign, i) => ({ scroll: settled[i + 1], u: sign.at - gap })),
        { scroll: section.offsetHeight - view * 0.5, u: RIDE + 70 },
      ];
    }

    function metres(scroll: number) {
      const i = Math.max(1, marks.findIndex((m) => m.scroll > scroll));
      if (scroll >= marks[marks.length - 1].scroll) return marks[marks.length - 1].u;
      const a = marks[i - 1];
      const b = marks[i];
      return a.u + (b.u - a.u) * ease(clamp01((scroll - a.scroll) / (b.scroll - a.scroll)));
    }

    /** The words are pinned near the bottom, then leave with the scroll; fade them as they go. */
    function words(scroll: number) {
      const line = view - rest;
      for (const s of stops) {
        const bottom = Math.min(s.bottom - scroll, Math.max(s.top + s.height - scroll, line));
        const off = (line - bottom) / view;
        const seen = off > 0 ? 1 - smooth(0.01, 0.15, off) : 1 - smooth(0.01, 0.15, -off);
        s.text.style.opacity = seen.toFixed(3);
        s.text.style.pointerEvents = seen < 0.2 ? "none" : "";
      }
    }

    /* ---------- size: start sharp, step down if the device can't keep up ---------- */

    let ratio = Math.min(window.devicePixelRatio, 1.5);
    let slow = 0;
    let frames = 0;
    let still = false; // too slow to animate: draw only when the bike moves
    function resize() {
      measure();
      const { width, height } = box.getBoundingClientRect();
      if (width && height) ride?.resize(width, height, ratio);
    }
    function pace(ms: number) {
      slow += ms;
      if (++frames < 40) return;
      const mean = slow / frames;
      slow = frames = 0;
      if (mean < 24) return;
      if (ratio > FLOOR) {
        ratio = Math.max(FLOOR, ratio * 0.8);
        resize();
      } else if (mean > 60) {
        still = true;
      }
    }

    /* ---------- loop, only while the section is on screen ---------- */

    function tick(now: number) {
      frame = requestAnimationFrame(tick);
      const ms = Math.min(100, now - last);
      last = now;
      const scroll = -section.getBoundingClientRect().top;
      words(scroll);

      const goal = metres(scroll);
      at ??= goal;
      at += (goal - at) * (1 - Math.exp(-ms / 170));
      look += (pointer - look) * (1 - Math.exp(-ms / 260));
      clock += ms / 1000;
      if (!ride) return;

      const moving = Math.abs(goal - at) > 0.02 || Math.abs(pointer - look) > 0.01;
      odd = !odd;
      // parked: the sea and the lights are fine at half the frames
      if (!moving && (still || odd)) return;
      ride.render(clock, at, look);
      if (moving) pace(ms);
    }
    const start = () => {
      if (frame || document.hidden) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };

    async function load() {
      await settled();
      if (gone) return;
      try {
        const { createRide } = await import("@/components/ride/scene");
        const font = getComputedStyle(document.body).fontFamily;
        // a font that fails to load only changes the lettering on the signs
        await document.fonts.load(`600 100px ${font}`).catch(() => []);
        if (gone) return;
        const made = createRide(screen, signs, font, window.innerWidth < 768);
        await made.ready;
        if (gone) return made.dispose();
        ride = made;
        resize();
        ride.render(clock, at ?? metres(-section.getBoundingClientRect().top), 0);
        section.dataset.ready = "";
      } catch (error) {
        // usually a browser without WebGL: every stop shows its picture instead
        console.warn("The ride can't be drawn here.", error);
        section.dataset.still = "";
      }
    }

    measure();
    let inView = false;
    const seen = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView) start();
      else stop();
    });
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        void load();
      },
      { rootMargin: "120% 0px" },
    );
    const size = new ResizeObserver(resize);
    const visible = () => (document.hidden ? stop() : inView && start());
    const lost = () => {
      section.dataset.still = "";
      stop();
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType === "mouse") pointer = (e.clientX / window.innerWidth) * 2 - 1;
    };
    seen.observe(section);
    near.observe(section);
    size.observe(box);
    size.observe(section);
    document.addEventListener("visibilitychange", visible);
    screen.addEventListener("webglcontextlost", lost);
    window.addEventListener("pointermove", move, { passive: true });

    return () => {
      gone = true;
      stop();
      seen.disconnect();
      near.disconnect();
      size.disconnect();
      document.removeEventListener("visibilitychange", visible);
      screen.removeEventListener("webglcontextlost", lost);
      window.removeEventListener("pointermove", move);
      ride?.dispose();
    };
  }, [signs]);

  return (
    <div ref={stage} aria-hidden className="ride-stage">
      {children}
      <canvas ref={canvas} className="ride-canvas" />
    </div>
  );
}
