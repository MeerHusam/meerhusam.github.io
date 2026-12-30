"use client";

import Link from "next/link";
import { Fragment, useEffect, useRef, useState } from "react";
import passage from "@/lib/passage.json";

const { khateeb, ayah } = passage;
const recited = ayah.ar.slice(ayah.recitedFrom);
const starts = [...khateeb.t, ...ayah.t].map(([start]) => start);
const ayahAt = khateeb.ar.length;

/* The film, in seconds: stars and first light, then a stretch of night that repeats,
   then fourteen seconds of morning. The sun clears the dunes as the ayah begins. */
const NIGHT = 5;
const MORNING = 9;
const END = 23;

const chosen = () => {
  try {
    return localStorage.theme as string | undefined;
  } catch {}
};

/** Khutbah.dev. Night waits; scrolling, the Day button or the recitation brings the morning. */
export default function Dawn() {
  const section = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const [said, setSaid] = useState<number | null>(null); // words begun; null = not started
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const box = section.current!;
    const film = video.current!;
    const voice = audio.current!;
    const root = document.documentElement;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!chosen()) root.dataset.theme = "night"; // every visit starts before sunrise

    let until = root.dataset.theme === "day" ? END : 0; // how far into the morning; 0 = stay in the night
    let frame = 0;
    const run = () => void film.play().catch(() => {}); // refused on low battery: the picture stays

    const tick = () => {
      frame = requestAnimationFrame(tick);
      const scrolled = Math.min(1, Math.max(0, scrollY - box.offsetTop) / (box.offsetHeight - innerHeight));
      box.style.setProperty("--p", scrolled.toFixed(3));
      if (!voice.paused) {
        const t = MORNING + voice.currentTime;
        if (Math.abs(film.currentTime - t) > 0.15) film.currentTime = t;
        film.playbackRate = 1;
        if (film.paused) run();
        setSaid(starts.filter((s) => s <= voice.currentTime).length);
        if (voice.currentTime > starts[ayahAt] && !chosen()) root.dataset.theme = "day";
        return;
      }
      if (calm) return;
      if (scrolled > 0.03 && chosen() !== "night") until = Math.max(until, MORNING + scrolled * (END - MORNING));
      if (scrolled > 0.5 && !chosen()) root.dataset.theme = "day";
      if (!until) {
        if (film.currentTime >= MORNING) film.currentTime = NIGHT;
        film.playbackRate = 1;
        if (film.paused) run();
      } else if (until - film.currentTime > 0.1) {
        film.playbackRate = Math.min(4, Math.max(0.6, (until - film.currentTime) * 0.9));
        if (film.paused) run();
      } else film.pause();
    };

    // The Day/Night button moves the sun as well as the colours.
    const button = new MutationObserver(() => {
      if (!voice.paused) return;
      if (root.dataset.theme === "day") until = END;
      else if (until) {
        until = 0;
        film.currentTime = NIGHT;
        setSaid(null);
      }
    });
    button.observe(root, { attributeFilter: ["data-theme"] });

    const seen = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(frame);
      if (e.isIntersecting) return tick();
      film.pause();
      voice.pause();
      setSaid(null);
    });
    seen.observe(box);
    return () => {
      cancelAnimationFrame(frame);
      button.disconnect();
      seen.disconnect();
    };
  }, []);

  function toggle() {
    const voice = audio.current!;
    if (voice.paused) voice.play().catch(() => setSaid(null));
    else voice.pause();
  }

  const words = (list: string[], offset: number, end = "") =>
    list.map((word, i) => (
      <Fragment key={i}>
        <span className="whitespace-nowrap">
          <span className={`word ${said !== null && offset + i < said ? "said" : ""}`}>{word}</span>
          {i === list.length - 1 && end}
        </span>{" "}
      </Fragment>
    ));
  const inAyah = said !== null && said > ayahAt;
  const found = said !== null && said >= ayahAt + 4;
  const over = said !== null && !playing && said === starts.length;

  return (
    <section ref={section} id="khutbah" className="dawn">
      <div className="stage">
        <picture>
          <source media="(orientation: portrait)" srcSet="/film/first-tall.webp" />
          <img src="/film/first-wide.webp" alt="" loading="lazy" />
        </picture>
        <video ref={video} muted playsInline preload="none" onPlaying={(e) => (e.currentTarget.style.opacity = "1")} aria-hidden>
          <source media="(orientation: portrait)" src="/film/dawn-tall.mp4" type="video/mp4" />
          <source src="/film/dawn-wide.mp4" type="video/mp4" />
        </video>
        <audio
          ref={audio}
          src="/audio/ayah-9-72.m4a"
          preload="none"
          onPlay={() => {
            setPlaying(true);
            setSaid((s) => s ?? 0);
          }}
          onPause={() => setPlaying(false)}
          onEnded={() => setSaid(starts.length)}
        />

        <div className={`wrap lead ${said === null ? "" : "gone"}`}>
          <h2 className="max-w-[20ch] text-[2.125rem] md:max-w-[18ch] md:text-[clamp(3rem,5vw,4.75rem)]">
            Khutbah.dev lets people who don’t know Arabic follow the Friday khutbah
          </h2>
        </div>

        <p className={`wrap why ${said === null ? "" : "gone"}`}>
          <span>
            The khutbah is the talk before Friday prayer. In Riyadh it’s in Arabic, and many of the people sitting there
            don’t speak it.
          </span>
        </p>

        <div className={`wrap recital ${said === null ? "gone" : ""}`} aria-hidden={said === null}>
          <div className={inAyah ? "gone" : ""}>
            <p lang="ar" dir="rtl" className="font-khateeb text-[clamp(2rem,5.4vw,5rem)] leading-[1.75]">
              {words(khateeb.ar, 0)}
            </p>
            <p className="en">{khateeb.en}</p>
          </div>
          <div className={inAyah ? "" : "gone"}>
            <p lang="ar" dir="rtl" className="gold font-quran text-[clamp(2.25rem,4.8vw,4.75rem)] leading-[1.95]">
              ﴿… {words(recited, ayahAt, "﴾")}
            </p>
            <p className="en">… {ayah.en}</p>
            <p className={`gold mx-auto mt-4 w-fit rounded-full bg-[#0a1026]/60 px-5 py-1.5 text-lg transition-opacity duration-500 md:text-2xl ${found ? "" : "opacity-0"}`}>
              Khutbah.dev found it:{" "}
              <a href="https://quran.com/9/72" tabIndex={found ? 0 : -1} className="link font-medium">At-Tawbah 9:72</a>
            </p>
          </div>
        </div>

        <div className="wrap bar">
          <button
            type="button"
            onClick={toggle}
            aria-label={playing ? "Pause the recitation" : "Play the recitation, 14 seconds"}
            className="grid size-16 shrink-0 cursor-pointer place-items-center rounded-full bg-reader-gold text-reader transition-transform focus-visible:outline-white active:scale-95"
          >
            <svg viewBox="0 0 24 24" className="size-7 fill-current" aria-hidden>
              <path d={playing ? "M6 5h4v14H6zM14 5h4v14h-4z" : "M8 5v14l11-7z"} />
            </svg>
          </button>
          <p className="min-w-0 flex-1 text-base leading-snug md:max-w-md">
            {said === null
              ? "Play 14 seconds of a khutbah. He quotes the Qur’an without saying so, and Khutbah.dev finds it."
              : "Sheikh Maher al-Muaiqly, Masjid al-Haram, 6 November 2026"}
          </p>
          <p className="flex w-full flex-wrap gap-x-8 md:ms-auto md:w-auto">
            <Link href="/work/khutbah" className="link py-2.5">{over ? "How it found the ayah" : "How it works"}</Link>
            <a href="https://khutbah.dev" className="link py-2.5">Open Khutbah.dev</a>
          </p>
        </div>
      </div>
    </section>
  );
}
