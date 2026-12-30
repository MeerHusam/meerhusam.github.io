"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import passage from "@/lib/passage.json";
import { AYAAT, dome, NEVER, type Sky } from "./dome";
import { calm, useView } from "./moving";

/* Counted in the whole Qur'an: where the five ayaat with his first word are,
   and after how many words each one stops matching. */
const found = [
  { at: 307, until: 4 }, // 3:15
  { at: 1255, until: 2 }, // 9:21
  { at: 1306, until: 9 }, // 9:72, the one he's reciting
  { at: 1343, until: 2 }, // 9:109
  { at: 5094, until: 2 }, // 57:20
];
const THE_ONE = 1306;
const left = [AYAAT, 5, 2, 2, 1];
const when = [0, 2.8, 4.6, 6, 7.4]; // the second each word is said
const four = passage.ayah.ar.slice(passage.ayah.recitedFrom, passage.ayah.recitedFrom + 4);

const sky: Sky = { out: new Float32Array(AYAAT).fill(when[1]), one: THE_ONE, warm: when[1], rise: when[4] };
for (const { at, until } of found) sky.out[at] = when[until] ?? NEVER;

/** A star for every ayah. Each word he says puts out the ones that don't have it. */
export default function Stars({ children }: { children: React.ReactNode }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const started = useRef(0); // when this run began; 0 = not seen yet
  const [step, setStep] = useState(0);
  const [visible, setVisible] = useState(false);
  const box = useView<HTMLDivElement>((seen) => {
    setVisible(seen);
    if (seen) started.current ||= performance.now();
  }, 0.35);

  useEffect(() => {
    if (!visible) return;
    const draw = dome(canvas.current!);
    let frame = 0;
    const tick = () => {
      const seconds = calm() ? 99 : (performance.now() - started.current) / 1000;
      draw?.(sky, seconds, calm() ? 0 : performance.now() / 1000);
      setStep(when.filter((s) => s <= seconds).length - 1);
      if (!calm()) frame = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(frame);
  }, [visible]);

  return (
    <div ref={box} className="relative overflow-hidden bg-[radial-gradient(60%_45%_at_50%_62%,rgb(52_98_190/0.2),transparent)]">
      <canvas ref={canvas} className="absolute inset-0 size-full" aria-hidden />
      <div className="wrap relative flex min-h-svh flex-col items-center pb-10 pt-20 text-center md:pt-24">
        {children}
        <div className="mt-auto">
          <p lang="ar" dir="rtl" className="gold font-quran text-[clamp(2.5rem,8vw,7rem)] leading-[2]">
            {four.map((word, i) => (
              <span key={i} className={`word ${i < step ? "said" : ""}`}>{word}&nbsp;</span>
            ))}
          </p>
          <p className="mt-4 text-xl md:text-2xl">
            <span className="font-medium tabular-nums">{left[step].toLocaleString("en")}</span>{" "}
            {step === 4 ? "ayah left. It’s At-Tawbah 9:72." : step ? "ayaat left" : "ayaat in the Qur’an"}
          </p>
          <p className="mt-3 flex justify-center gap-x-8">
            <Link href="/recite" className="link py-2.5">Try it with your voice</Link>
            <button type="button" onClick={() => (started.current = performance.now())} className={`link cursor-pointer py-2.5 ${step === 4 ? "" : "hidden"}`}>
              Play it again
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
