"use client";

import { useRef } from "react";
import { site } from "@/lib/site";
import type { Sky } from "./dome";
import { night, usePlayableSky } from "./playable";

/** The opening: my name, what I do, and a star for every ayah. */
export default function Opening() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const sky = useRef<Sky>(night());
  const began = useRef(0);
  const handlers = usePlayableSky(canvas, sky, began);
  return (
    <section className="opening" {...handlers}>
      <canvas ref={canvas} aria-hidden />
      <div className="wrap relative flex min-h-[86svh] flex-col items-start justify-end pb-10 pt-24 md:pb-14">
        <h1 className="text-[clamp(2.75rem,13.3vw,4.5rem)] md:text-[clamp(4.5rem,7.2vw,7.5rem)]">{site.name}</h1>
        <p className="mt-4 text-xl leading-snug md:text-2xl md:leading-snug">
          Software engineer in Riyadh.
          <br />
          Mostly backend and applied AI.
        </p>
      </div>
    </section>
  );
}
