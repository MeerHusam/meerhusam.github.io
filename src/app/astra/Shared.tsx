import Link from "next/link";
import { site } from "@/lib/site";
import { Clock, Light, Reader } from "./Controls";
import s from "./astra.module.css";

export function Arrow() {
  return (
    <svg className={s.arrow} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
      <path d="M2 14 14 2M3 2h11v11" />
    </svg>
  );
}

export function Header({ subpage = false }: { subpage?: boolean }) {
  const home = subpage ? "/" : "";
  return (
    <header className={s.header + (subpage ? " site-head" : "")}>
      <Link href="/" prefetch={false} aria-label="Meer Husamuddin home" className={s.signature}>
        <svg viewBox="0 0 60 36" fill="none" stroke="currentColor" strokeWidth="4.5" aria-label="MH" role="img">
          <path d="M3 33 10 5h1l5 21L32 5h1l-7 28M40 3l-7 30m23-30-7 30M36 18h17" />
        </svg>
        <Clock />
      </Link>
      <nav aria-label="Portfolio">
        <a href={home + "#work"}>Work</a>
        <a href={home + "#about"}>About</a>
        <a href={`mailto:${site.email}`}>
          Email <Arrow />
        </a>
        <Light />
      </nav>
    </header>
  );
}

export function Project() {
  return (
    <section id="work" className={s.project}>
      <div>
        <h2>
          <a href="https://khutbah.dev">
            Khutbah.dev <Arrow />
          </a>
        </h2>
        <p>
          I know the Qur’an by heart and I still had trouble following the khutbah in Arabic. I built Khutbah.dev
          so people could read along in English.
        </p>
        <p>
          I added Urdu and Bengali too. My masjid shared the link <strong>14 Fridays in a row.</strong>
        </p>
        <p>
          Sometimes the khateeb quotes just part of an ayah. I wrote code to find it so you can see the source as
          you listen.
        </p>
        <div className={s.links}>
          <a href="/work/khutbah">How I find an ayah</a>
          <a href="/work/live-translation">Testing live translation</a>
        </div>
      </div>
      <Reader />
    </section>
  );
}

export function Background() {
  return (
    <section id="about" className={s.about}>
      <div>
        <h2>Where I work</h2>
        <p>
          I’m a full stack engineer at <strong>Ajras</strong>, a Saudi fintech. Mostly backend.
        </p>
        <p>
          I led backend work at Ilmm. I also spent two summers at Prince Sultan University’s Robotics and IoT Lab.
        </p>
      </div>
      <div>
        <h2>Where I studied</h2>
        <p>
          I studied Computer Science at <strong>Prince Sultan University</strong> and spent a semester at the
          University of Florida.
        </p>
        <p>I graduated in 2025, ranked first in the College of Computer and Information Sciences.</p>
      </div>
    </section>
  );
}

export function Contact() {
  return (
    <footer className={s.contact}>
      <h2>Email is the best way to reach me.</h2>
      <a className={s.email} href={`mailto:${site.email}`}>
        {site.email} <Arrow />
      </a>
      <div className={s.links}>
        <a href={site.github}>GitHub</a>
        <a href={site.linkedin}>LinkedIn</a>
        <a href={site.cv}>CV (PDF)</a>
      </div>
    </footer>
  );
}
