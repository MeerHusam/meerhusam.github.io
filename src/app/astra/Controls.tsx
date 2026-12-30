"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { toggleTheme } from "@/components/ThemeSwitch";
import en from "@/assets/reader-en.webp";
import ur from "@/assets/reader-ur.webp";
import bn from "@/assets/reader-bn.webp";
import s from "./astra.module.css";

export function Clock() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const formatter = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Riyadh",
    });
    const update = () => setTime(formatter.format(new Date()));
    update();
    const id = setInterval(update, 10000);
    return () => clearInterval(id);
  }, []);
  return <span className={s.clock}>Riyadh &nbsp;{time}</span>;
}

export function Light() {
  return (
    <button className={s.light} onClick={toggleTheme}>
      <span className="night-only">
        <span className="sr-only">Switch to day</span>
        <svg viewBox="0 0 24 24" aria-hidden>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2.3 2.3M18 18l2 2M4 20l2-2M18 6l2-2" />
        </svg>
      </span>
      <span className="day-only">
        <span className="sr-only">Switch to night</span>
        <svg viewBox="0 0 24 24" aria-hidden>
          <path d="M21 14A9.2 9.2 0 0 1 10 3a9.2 9.2 0 1 0 11 11Z" />
        </svg>
      </span>
    </button>
  );
}

const readers = [
  { code: "en", language: "English", poster: en },
  { code: "ur", language: "Urdu", poster: ur },
  { code: "bn", language: "Bengali", poster: bn },
];

// Leave bandwidth for the opening sky until a project is close to the viewport.
function useNearby() {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setNear(true);
        observer.disconnect();
      }
    }, { rootMargin: "320px 0px" });
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);
  return { ref, near };
}

export function NearView({ children, className }: { children: React.ReactNode; className: string }) {
  const { ref, near } = useNearby();
  return (
    <div ref={ref} className={className}>
      {near ? children : <noscript>{children}</noscript>}
    </div>
  );
}

export function Reader({ layered = false }: { layered?: boolean }) {
  const { ref, near } = useNearby();
  const [selected, select] = useState(readers[0]);
  const resume = useRef({ time: 0, play: false });
  const [activated, setActivated] = useState(false);
  const [playing, setPlaying] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  function toggle() {
    setActivated(true);
    const film = video.current!;
    if (film.paused) void film.play().catch(() => setPlaying(false));
    else film.pause();
  }
  return (
    <figure className={s.reader}>
      <div className={s.languages} role="group" aria-label="Translation">
        {readers.map((reader) => (
          <button
            key={reader.code}
            aria-pressed={reader === selected}
            onClick={() => {
              if (selected === reader) return;
              const film = video.current!;
              if (film.readyState >= 1) {
                resume.current = { time: film.ended ? 0 : film.currentTime, play: !film.paused };
              }
              setPlaying(false);
              select(reader);
            }}
          >
            {reader.language}
          </button>
        ))}
      </div>
      <div className="recordings" ref={ref}>
        {layered && near &&
          readers
            .filter((item) => item !== selected)
            .map((item) => (
              <Image key={item.code} src={item.poster} sizes="(max-width: 800px) 40vw, 230px" alt="" />
            ))}
        <button
          className={s.screen}
          onClick={toggle}
          aria-label={playing ? "Pause screen recording" : "Play screen recording in " + selected.language}
        >
          <video
            key={selected.code}
            ref={video}
            muted
            playsInline
            preload={activated ? "metadata" : "none"}
            poster={layered && !near ? undefined : selected === readers[0] ? "/astra/reader.webp" : selected.poster.src}
            src={`/reader/${selected.code}.mp4`}
            onLoadedMetadata={({ currentTarget }) => {
              const { time, play } = resume.current;
              if (time) currentTarget.currentTime = time;
              if (play) void currentTarget.play().catch(() => setPlaying(false));
            }}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
          />
        </button>
      </div>
      <figcaption>
        <button onClick={toggle}>{playing ? "Pause" : "Play"} the silent screen recording</button>
      </figcaption>
    </figure>
  );
}
