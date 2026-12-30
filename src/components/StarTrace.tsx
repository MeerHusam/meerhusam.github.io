"use client";

import { useEffect, useRef, type RefObject } from "react";
import { AYAAT } from "./dome";
import passage from "@/lib/passage.json";

const cue = passage.ayah.t[0][0];
const smooth = (value: number) => {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
};

// Draw from the audio clock. Pause, buffering and replay cannot move the sky out of sync.
export default function StarTrace({ audio }: { audio: RefObject<HTMLAudioElement | null> }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = canvas.current!;
    const voice = audio.current!;
    const ctx = el.getContext("2d");
    if (!ctx || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let seed = 72;
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const stars = Array.from({ length: AYAAT - 5 }, () => ({
      radius: 0.4 + rand() ** 2 * 0.57,
      angle: rand() * 2 * Math.PI,
      delay: rand(),
      size: 0.55 + rand() ** 5 * 1.4,
    }));
    let frame = 0;
    const render = () => {
      const t = voice.currentTime;
      const width = el.clientWidth;
      const dpr = Math.min(1.5, devicePixelRatio);
      const dim = Math.round(width * dpr);
      if (el.width !== dim) el.width = el.height = dim;
      ctx.clearRect(0, 0, dim, dim);
      if (t >= cue + 0.4) return;
      ctx.fillStyle = document.documentElement.dataset.theme === "day" ? "#284466" : "#fff1d3";
      for (const star of stars) {
        const gather = smooth((t - cue + 3.5 - star.delay * 1.7) / 1.95);
        const alpha = smooth(t - star.delay) * (1 - smooth((gather - 0.65) / 0.35));
        if (!alpha) continue;
        const radius = ((star.radius * (1 - gather) + 0.36 * gather) * dim) / 2;
        const a = star.angle + t * 0.07 + gather * 0.92;
        const s = dpr * star.size;
        ctx.globalAlpha = alpha * (0.09 + star.size * 0.14);
        ctx.fillRect(dim / 2 + Math.cos(a) * radius, dim / 2 + Math.sin(a) * radius, s, s);
      }
      if (!voice.paused) frame = requestAnimationFrame(render);
    };
    const start = () => {
      cancelAnimationFrame(frame);
      render();
    };
    start();
    voice.addEventListener("play", start);
    return () => {
      cancelAnimationFrame(frame);
      voice.removeEventListener("play", start);
    };
  }, [audio]);
  return <canvas ref={canvas} className="star-trace" aria-hidden />;
}
