"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { AYAAT } from "@/components/dome";
import amplitude from "./amplitude.json";
import s from "./astra.module.css";

// Amplitude contains one RMS sample per 25 ms of ayah-9-72.m4a,
// square-root compressed and normalised to 100.
export function Wave({ progress }: { progress: number }) {
  return (
    <svg viewBox="0 0 210 40" aria-hidden className={s.wave}>
      {Array.from({ length: 70 }, (_, i) => {
        const h = Math.max(...amplitude.slice(i * 8, i * 8 + 8)) * 0.32;
        return <rect key={i} x={3 * i} y={20 - h / 2} width="1.8" rx=".9" height={h} fill="currentColor" opacity={i < progress * 70 ? 1 : .57}/>;
      })}
    </svg>
  );
}

// An arch of 6,236 points. Paint the sky only on resize, then let CSS
// dim it behind the text and isolate the matched star during playback.
export function Stars() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const observer = new ResizeObserver(() => {
      const dpr = Math.min(2, window.devicePixelRatio);
      const { clientWidth: w, clientHeight: h } = canvas;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.scale(dpr, dpr);
      let seed = 72;
      const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
      const scale = Math.min(1, Math.sqrt(w / 1150));
      for (let i = 0; i < AYAAT - 1; i++) {
        const x = rand();
        const y = rand() < .48 ? rand() : Math.abs(.13 + (x - .5) ** 2 * 1.8 + (rand() + rand() + rand() - 1.5) * .22);
        const r = (.32 + rand() ** 4 * .66 + (rand() < .014 ? rand() * 1.35 : 0)) * scale;
        ctx.beginPath();
        ctx.fillStyle = rand() < .2 ? "#ffe2c0" : "#cee3ff";
        ctx.globalAlpha = (.26 + rand() * .72) * Math.min(1, r * 1.45);
        ctx.arc(x * w, y * h, r, 0, 2 * Math.PI);
        ctx.fill();
      }
    });
    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);
  return <canvas aria-hidden ref={ref} className={s.stars} />;
}

// The clip runs clockwise from twelve o'clock. Smooth adjacent samples
// across the folds so the ridge of each line follows the voice.
function drawRing(ctx: CanvasRenderingContext2D, size: number) {
  const { PI, sin, cos } = Math;
  ctx.scale(size / 1000, size / 1000);
  ctx.translate(500, 500);
  const points = amplitude.map((_, i) => {
    let v = 0;
    for (let j = -10; j <= 10; j++) {
      v += (11 - Math.abs(j)) * amplitude[(i + j + amplitude.length) % amplitude.length];
    }
    return v / 12100;
  });
  for (let layer = 0; layer < 200; layer++) {
    const u = layer / 199;
    const f = u * PI * 2;
    const ink = ctx.createLinearGradient(-230, -420, 280, 380);
    ink.addColorStop(0, "#009f91");
    ink.addColorStop(.39, "#076671");
    ink.addColorStop(.68, "#033049");
    ink.addColorStop(1, "#029889");
    ctx.strokeStyle = ink;
    ctx.globalAlpha = .34 + .48 * Math.pow(Math.abs(cos(f)), 3);
    ctx.lineWidth = 1.22;
    ctx.beginPath();
    for (let i = 0; i < points.length; i++) {
      const a = i * 2 * PI / points.length;
      const v = points[i];
      const ridge = 56 * sin(3 * a - f * .78) + 31 * cos(5 * a + f * .5) + 16 * sin(7 * a - f);
      const r = 182 + 167 * u + ridge * (.3 + .3 * u + v * .5) + v * (28 + u * 48);
      const angle = a + .1 * sin(a * 4 + f) + .06 * cos(3 * a - f);
      ctx.lineTo(r * sin(angle), -r * cos(angle));
    }
    ctx.closePath();
    ctx.stroke();
  }
}

export function Ring({ progress }: { progress: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.resetTransform();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawRing(ctx, canvas.width);
  }, []);
  return (
    <span className={s.ring} aria-hidden>
      <canvas width={1600} height={1600} ref={ref} style={{
        "--energy": amplitude[Math.floor(progress * amplitude.length)] ?? 0,
      } as CSSProperties} />
      <svg viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="11.9" strokeWidth=".18" opacity=".32" />
        <circle cx="50" cy="50" r="11.9" strokeWidth=".6" pathLength="1" strokeDasharray={`${progress} 1`} />
      </svg>
    </span>
  );
}
