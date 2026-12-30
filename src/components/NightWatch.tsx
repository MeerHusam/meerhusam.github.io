"use client";

import { useEffect, useRef, useState } from "react";
import { lunarFrame } from "@/lib/phase";

// First image index for each phase in the 30-frame lunar atlas.
const phases = [
  [0, "New moon"],
  [1, "Waxing crescent"],
  [7, "First quarter"],
  [9, "Waxing gibbous"],
  [15, "Full moon"],
  [16, "Waning gibbous"],
  [22, "Last quarter"],
  [24, "Waning crescent"],
] as const;
const date = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Riyadh",
  day: "numeric",
  month: "long",
  year: "numeric",
});

export default function NightWatch({ active }: { active: boolean }) {
  const panel = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [start, setStart] = useState(0);
  const [offset, setOffset] = useState(0);
  const moment = start + offset * 86400000;
  const frame = lunarFrame(moment);
  const phase = phases.findLast(([first]) => frame >= first)?.[1];
  const day = start ? date.format(moment) : "";
  useEffect(() => {
    const scene = trigger.current!.closest<HTMLElement>(".lunar")!;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    function move(event: PointerEvent) {
      if (calm.matches || event.pointerType !== "mouse") return;
      const rect = scene.getBoundingClientRect();
      scene.style.setProperty("--east", String((event.clientX - rect.left) / rect.width - 0.5));
      scene.style.setProperty("--north", String((event.clientY - rect.top) / rect.height - 0.5));
    }
    scene.addEventListener("pointermove", move);
    return () => scene.removeEventListener("pointermove", move);
  }, []);
  return (
    <>
      <div className="nebula" aria-hidden />
      <div className="skyline" aria-hidden />
      <button
        className="explore"
        hidden={active}
        ref={trigger}
        onClick={() => {
          setStart(Date.now());
          setOffset(0);
          panel.current!.showModal();
        }}
      >
        <svg viewBox="0 0 32 24" width="32" height="24" fill="none" stroke="currentColor" aria-hidden>
          <circle cx="16" cy="12" r="9" />
          <ellipse cx="16" cy="12" rx="15" ry="4.5" transform="rotate(-26 16 12)" />
        </svg>
        Explore the moon
      </button>
      <dialog
        ref={panel}
        className="ephemeris"
        aria-label="Explore the moon"
        onClose={() => trigger.current?.focus()}
      >
        <button type="button" className="close-sky" onClick={() => panel.current?.close()}>
          Close <span aria-hidden>×</span>
        </button>
        {start > 0 && (
          <div className="phase-view">
            <p className="datum">Riyadh · {day}</p>
            <div
              className="phase-disc"
              style={{ "--moon": `url(/moon/${frame}.webp)` } as React.CSSProperties}
            />
            <h2 aria-live="polite">{phase}</h2>
            <div className="time-scale">
              <button
                disabled={offset <= -15}
                onClick={() => setOffset(offset - 1)}
                aria-label="Previous day"
              >
                ←
              </button>
              <input
                type="range"
                aria-label="Day relative to today"
                aria-valuetext={day}
                min="-15"
                max="15"
                value={offset}
                onChange={(e) => setOffset(+e.target.value)}
              />
              <button disabled={offset >= 15} onClick={() => setOffset(offset + 1)} aria-label="Next day">
                →
              </button>
            </div>
            <button className="reset-day" onClick={() => setOffset(0)}>
              Back to tonight
            </button>
            <small>Approximate phase · NASA imagery</small>
          </div>
        )}
      </dialog>
    </>
  );
}
