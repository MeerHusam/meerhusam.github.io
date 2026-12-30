"use client";

import { useEffect, useRef, useState } from "react";
import StarTrace from "./StarTrace";
import NightWatch from "./NightWatch";
import passage from "@/lib/passage.json";
import amplitude from "@/app/astra/amplitude.json";
import { AYAAT } from "./dome";

const { ayah, khateeb } = passage;
const quote = ayah.ar.slice(ayah.recitedFrom);

// Draw 14 seconds of audio clockwise. Each line represents 25 ms.
function dial() {
  const lines = amplitude
    .map((v, i) => {
      const a = (i / amplitude.length) * Math.PI * 2;
      const at = (r: number) => [Math.sin(a) * r, -Math.cos(a) * r].map((n) => n.toFixed(2)).join(" ");
      return "M" + at(187) + "L" + at(187 + v * 0.32);
    })
    .join("");
  return (
    <svg viewBox="-250 -250 500 500" className="dial" aria-hidden fill="none" stroke="currentColor">
      <circle r="177" opacity=".45" strokeWidth=".65" />
      <path id="audio-trace" d={lines} strokeWidth="1" strokeLinecap="round" opacity=".76" />
      <circle r="235" opacity=".5" strokeDasharray="1 5.15" strokeWidth="2" />
      {Array.from({ length: 14 }, (_, i) => (
        <path key={i} transform={`rotate(${(i * 360) / 14})`} d="M0 -229v12" />
      ))}
      <circle r="177" className="elapsed" pathLength="1" strokeWidth="2" transform="rotate(-90)" />
      <circle cy="-177" r="4" className="needle" />
    </svg>
  );
}

const face = dial();

export default function Lunar({ observatory = false }: { observatory?: boolean }) {
  const audio = useRef<HTMLAudioElement>(null);
  const control = useRef<HTMLButtonElement>(null);
  const container = useRef<HTMLElement>(null);
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const active = time > 0 || playing;
  const inAyah = time >= ayah.t[0][0];
  const part = inAyah ? ayah : khateeb;
  const found = time >= ayah.t[3][0];
  const candidates = !inAyah ? AYAAT : found ? 1 : time < ayah.t[1][0] ? 5 : 2;
  const action = playing ? "Pause" : time >= 14 ? "Replay" : time > 0 ? "Resume" : "Hear it find a Qur’an passage";
  useEffect(() => {
    if (!playing) return;
    const voice = audio.current!;
    let frame: number;
    function tick() {
      setTime(Math.floor(voice.currentTime * 20) / 20);
      frame = requestAnimationFrame(tick);
    }
    tick();
    const seen = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) voice.pause();
    });
    seen.observe(container.current!);
    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
    };
  }, [playing]);

  function toggle() {
    const voice = audio.current!;
    if (!voice.paused) return voice.pause();
    setFailed(false);
    voice.play().catch((error) => {
      if (error.name !== "AbortError") setFailed(true);
    });
  }

  return (
    <section
      ref={container}
      className="lunar"
      data-active={active}
      data-found={found}
      data-quoting={inAyah}
      style={{ "--progress": time / 14 } as React.CSSProperties}
    >
      {observatory && <NightWatch active={active} />}
      <div className="dust" aria-hidden />
      <div className="land" aria-hidden />
      <div className="bounds first">
        <div className="identity">
          <div className="opening-copy">
            <div inert={active}>
              <h1>
                Meer{" "}
                <br />
                Husamuddin
              </h1>
              <p>
                I’m a software engineer in Riyadh.
                <br />
                Mostly backend and applied AI.
              </p>
              <p>
                I built <a href="#work">Khutbah.dev</a> so people who don’t speak Arabic can follow the talk before
                Friday prayer.
              </p>
            </div>
            {active && (
              <div className="listening">
                <p>Masjid al-Haram · 6 November 2026</p>
                <p lang="ar" dir="rtl" className={inAyah ? "font-quran" : "font-khateeb"}>
                  {(inAyah ? quote : khateeb.ar).map((word, i) => (
                    <span key={i} data-lit={time >= part.t[i][0]}>
                      {word}{" "}
                    </span>
                  ))}
                </p>
                <p>
                  {inAyah && "… "}
                  {part.en}
                </p>
                <p aria-live="polite">
                  {found ? (
                    <a href="/work/khutbah">At-Tawbah 9:72 · How I found it</a>
                  ) : inAyah ? (
                    "The khateeb begins reciting…"
                  ) : (
                    "The khateeb’s words"
                  )}
                </p>
              </div>
            )}
          </div>
          <audio
            ref={audio}
            src="/audio/ayah-9-72.m4a"
            preload="none"
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onEnded={() => {
              setPlaying(false);
              setTime(14);
            }}
          />
          <div className="transport">
            <button type="button" ref={control} onClick={toggle}>
              <span className="disc">
                <svg viewBox="0 0 24 24" aria-hidden fill="currentColor">
                  <path
                    d={
                      playing
                        ? "M5 4h5v16H5zM14 4h5v16h-5z"
                        : "M6 3.9Q6 2 7.8 3L21 11Q22.6 12 21 13L7.8 21Q6 22 6 20Z"
                    }
                  />
                </svg>
              </span>
              {action}
              <span className="duration" aria-hidden>
                0:{String(Math.ceil(14 - time)).padStart(2, "0")}
              </span>
            </button>
            {active && (
              <button
                className="return"
                onClick={() => {
                  audio.current!.pause();
                  audio.current!.currentTime = 0;
                  setTime(0);
                  control.current?.focus();
                }}
              >
                Back to intro
              </button>
            )}
            {failed && <a href="/work/khutbah">Read the story</a>}
          </div>
        </div>
        <div className="instrument">
          <button
            type="button"
            className="lunar-face"
            aria-label={playing ? "Pause the recording" : "Play the khutbah recording"}
            onClick={toggle}
          >
            {observatory && active && <StarTrace audio={audio} />}
            <span className="lunar-disc" />
            {observatory && <span className="orbit-lines" aria-hidden />}
            {face}
            {active && (
              <svg className="dial played" viewBox="-250 -250 500 500" aria-hidden>
                <use href="#audio-trace" fill="none" stroke="currentColor" strokeWidth="2.4" />
              </svg>
            )}
            {inAyah && (
              <span aria-hidden className="remaining">
                {Array.from({ length: 5 }, (_, i) => (
                  <i key={i} data-out={i >= candidates} />
                ))}
              </span>
            )}
          </button>
          <a className="find" href="/recite">
            <span aria-hidden>✦</span>
            {found ? "One ayah left." : inAyah ? candidates + " ayaat left." : "6,236 stars. One per ayah."}{" "}
            <u>Recite one</u>
          </a>
        </div>
      </div>
    </section>
  );
}
