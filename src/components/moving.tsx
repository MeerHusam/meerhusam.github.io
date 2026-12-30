"use client";

import { useEffect, useRef } from "react";
import type { StaticImageData } from "next/image";

/** Calls back when something comes into view, and when it leaves. */
export function useView<T extends Element>(change: (visible: boolean, el: T) => void, threshold = 0.4) {
  const ref = useRef<T>(null);
  const latest = useRef(change);
  useEffect(() => {
    latest.current = change;
  });
  useEffect(() => {
    const seen = new IntersectionObserver(([e]) => latest.current(e.isIntersecting, e.target as T), { threshold });
    seen.observe(ref.current!);
    return () => seen.disconnect();
  }, [threshold]);
  return ref;
}

export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Holds the CSS animations inside it until it's on screen. */
export function WhenSeen({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useView<HTMLDivElement>((visible, el) => {
    if (visible) el.dataset.seen = "";
  });
  return <div ref={ref} className={`when-seen ${className}`}>{children}</div>;
}

const STILL = 7.8; // the second the still pictures show, 3:26 in the khutbah

/** Khutbah.dev itself, filmed at the same second in three languages. */
export function Readers({ readers }: { readers: { still: StaticImageData; film: string; language: string }[] }) {
  const ref = useView<HTMLUListElement>((visible, el) => {
    for (const film of el.querySelectorAll("video")) {
      if (!visible || calm()) film.pause();
      else {
        if (!film.currentTime) film.currentTime = STILL;
        film.play().catch(() => {}); // the still stays
      }
    }
  }, 0.15);
  return (
    <ul ref={ref} className="readers">
      {readers.map(({ still, film, language }) => (
        <li key={language}>
          <video
            muted
            loop
            playsInline
            preload="none"
            poster={still.src}
            width={640}
            height={1310}
            aria-label={`Khutbah.dev on a phone. The khateeb’s Arabic lights up word by word, and the ${language} moves with it`}
          >
            <source src={film} type="video/mp4" />
          </video>
          <p className="mt-3 text-center text-base text-soft">{language}</p>
        </li>
      ))}
    </ul>
  );
}

/** The night from the opening, again, for the end of the page. */
export function Night() {
  const ref = useView<HTMLVideoElement>((visible, film) => {
    if (!visible || calm()) return film.pause();
    if (film.currentTime < 5) film.currentTime = 5;
    film.play().catch(() => {});
  }, 0.05);
  return (
    <>
      <picture>
        <source media="(orientation: portrait)" srcSet="/film/night-tall.webp" />
        <img src="/film/night-wide.webp" alt="" loading="lazy" />
      </picture>
      <video
        ref={ref}
        muted
        playsInline
        preload="none"
        aria-hidden
        onPlaying={(e) => (e.currentTarget.style.opacity = "1")}
        onTimeUpdate={(e) => {
          if (e.currentTarget.currentTime >= 9) e.currentTarget.currentTime = 5;
        }}
      >
        <source media="(orientation: portrait)" src="/film/dawn-tall.mp4" type="video/mp4" />
        <source src="/film/dawn-wide.mp4" type="video/mp4" />
      </video>
    </>
  );
}

/** The end of the page: the sun comes up when you get there. */
export function Morning() {
  const ref = useView<HTMLVideoElement>((visible, film) => {
    if (!visible || calm()) return film.pause();
    if (film.currentTime < 5 || film.ended) film.currentTime = 5;
    film.play().catch(() => {});
  }, 0.45);
  return (
    <>
      <picture>
        <source media="(orientation: portrait)" srcSet="/film/night-tall.webp" />
        <img src="/film/night-wide.webp" alt="" loading="lazy" />
      </picture>
      <video ref={ref} muted playsInline preload="none" aria-hidden onPlaying={(e) => (e.currentTarget.style.opacity = "1")}>
        <source media="(orientation: portrait)" src="/film/dawn-tall.mp4" type="video/mp4" />
        <source src="/film/dawn-wide.mp4" type="video/mp4" />
      </video>
    </>
  );
}
