"use client";

import { useEffect, useRef, useState } from "react";
import passage from "@/lib/passage.json";
import { Ring, Stars, Wave } from "./Art";
import s from "./astra.module.css";

const { khateeb, ayah } = passage;
const recited = ayah.ar.slice(ayah.recitedFrom);

function Transcript({ time }: { time: number }) {
  const inAyah = time >= ayah.t[0][0];
  const found = time >= ayah.t[3][0];
  const part = inAyah ? ayah : khateeb;
  return (
    <div className={s.transcript}>
      <p className={s.source}>Masjid al-Haram · 6 November 2026</p>
      <p lang="ar" dir="rtl" className={inAyah ? "font-quran" : "font-khateeb"}>
        {(inAyah ? recited : khateeb.ar).map((word, i) => (
          <span key={i} data-said={time >= part.t[i][0]}>{word}{" "}</span>
        ))}
      </p>
      <p>{inAyah && "… "}{part.en}</p>
      <div aria-live="polite" className={s.match}>
        {found ? <a href="/work/khutbah">At-Tawbah 9:72 · How I found the ayah</a> : inAyah ? "The khateeb begins reciting…" : "The khateeb’s words"}
      </div>
    </div>
  );
}

export function Hearing({ sky = false, children }: { sky?: boolean; children: React.ReactNode }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState(false);
  const active = playing || time > 0;
  const control = useRef<HTMLButtonElement>(null);
  const progress = Math.min(1, time / 14);
  const action = playing ? "Pause" : time >= 14 ? "Replay" : time > 0 ? "Resume" : "Play";
  useEffect(() => {
    if (!playing) return;
    let frame: number;
    const read = () => {
      setTime(Math.floor(audio.current!.currentTime * 50) / 50);
      frame = requestAnimationFrame(read);
    };
    read();
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  function toggle() {
    const voice = audio.current!;
    if (!voice.paused) return voice.pause();
    setError(false);
    voice.play().catch(() => setError(true));
  }

  return (
    <div className={s.hearing} data-active={active} data-found={time >= ayah.t[3][0]}>
      {sky && <><Stars /><span className={s.star} aria-hidden /></>}
      <audio ref={audio} src="/audio/ayah-9-72.m4a" preload="none"
        onPlay={() => { setTime(audio.current!.currentTime); setPlaying(true); }} onPause={() => setPlaying(false)}
        onEnded={() => { setPlaying(false); setTime(14); }} />
      <div className={s.copy}>
        <div className={s.intro} inert={active}>{children}</div>
        {active && <Transcript time={time} />}
      </div>
      <div className={s.player}>
        <button ref={control} className={s.play} onClick={toggle} aria-label={action + " the khutbah, 14 seconds"}>
          {!sky && <Ring progress={progress} />}
          <span className={s.icon}>
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden>
              <path d={playing ? "M5 4h5v16H5zM14 4h5v16h-5z" : "M6 3.9Q6 2 7.8 3L21 11Q22.6 12 21 13L7.8 21Q6 22 6 20Z"} />
            </svg>
          </span>
          {sky && <><span>{active ? action : "Hear it find an ayah"}</span><Wave progress={progress} /></>}
          <span className={s.time}>0:{String(Math.ceil(14 - time)).padStart(2, "0")}</span>
        </button>
        {error && <p role="alert">Couldn’t play the recording. <a href="/work/khutbah">Read how it works</a></p>}
        {active && <button className={s.close} onClick={() => {
          audio.current!.pause();
          audio.current!.currentTime = 0;
          setTime(0);
          control.current?.focus();
        }}>Back to intro</button>}
      </div>
    </div>
  );
}
