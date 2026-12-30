import Lunar from "@/components/Lunar";
import { Route } from "@/components/figures";
import { jobs, site } from "@/lib/site";
import { Arrow, Header } from "./astra/Shared";
import { NearView, Reader } from "./astra/Controls";
import a from "./astra/astra.module.css";

export default function Portfolio({ observatory = false }: { observatory?: boolean }) {
  return (
    <div className={a.desert + (observatory ? " portfolio observatory" : " portfolio")}>
      <link rel="preload" as="image" href="/astra/stars-tall.webp" media="(max-width: 800px)" />
      <link rel="preload" as="image" href="/astra/earthshine.webp" />
      {observatory ? (
        <>
          <link rel="preload" as="image" href="/observatory/wadi-small.webp" media="(max-width: 800px)" />
          <link rel="preload" as="image" href="/observatory/wadi.webp" media="(width > 800px)" />
        </>
      ) : (
        <>
          <link
            rel="preload"
            as="image"
            href="/astra/horizon.webp"
            media="(max-width: 800px)"
            fetchPriority="high"
          />
          <link
            rel="preload"
            as="image"
            href="/astra/night.webp"
            media="(width > 800px)"
            fetchPriority="high"
          />
        </>
      )}
      <Header />
      <Lunar observatory={observatory} />

      <section id="work" className="bounds feature reader-story">
        <div className="story">
          <h2>
            <a href="https://khutbah.dev">
              Khutbah.dev <Arrow />
            </a>
          </h2>
          <p>
            I’m a Hafidh of the Qur’an. I know it by heart, and I still had trouble following the Friday
            khutbah in Arabic.
          </p>
          <p>
            I built a reader that follows the khateeb word by word. You can read along in English, Urdu or
            Bengali. <strong>My masjid shared it 14 Fridays in a row.</strong>
          </p>
          <div className="stories">
            <a href="/work/khutbah">
              How I find part of an ayah <Arrow />
            </a>
            <a href="/work/live-translation">
              What I learnt testing live translation <Arrow />
            </a>
          </div>
        </div>
        <Reader layered />
      </section>

      <section className="bounds feature move">
        <div className="story">
          <h2>
            <a href="https://erada.health/en">
              Erada Health <Arrow />
            </a>
          </h2>
          <p>
            I built a health app in Arabic and English for a client. I was the only engineer, from the mobile
            app to the backend and payments.
          </p>
          <p>
            When Amazon’s Bahrain region went down, I moved the backend to Frankfurt and wrote down how to do
            it again.
          </p>
          <div className="stories">
            <a href="/work/erada">
              Moving the backend to Frankfurt <Arrow />
            </a>
          </div>
        </div>
        <NearView className="migration">
          <Route />
        </NearView>
      </section>

      <section id="about" className="bounds resume">
        <div>
          <h2>Where I’ve worked</h2>
          <ul>
            {jobs
              .filter((job) => !job.hidden)
              .map(({ place, when, what, href }) => (
                <li key={place}>
                  <h3>
                    {href ? (
                      <a href={href}>
                        {place} <Arrow />
                      </a>
                    ) : (
                      place
                    )}{" "}
                    <span>{when}</span>
                  </h3>
                  <p>{what}</p>
                </li>
              ))}
          </ul>
        </div>
        <div>
          <h2>Where I studied</h2>
          <h3>Prince Sultan University</h3>
          <p>
            I graduated in 2025 with a BSc in Computer Science. I ranked first in the College of Computer and
            Information Sciences.
          </p>
          <h3>University of Florida</h3>
          <p>I spent the fall of 2023 there on a fully funded exchange.</p>
          <h3>IEEEXtreme</h3>
          <p>My team finished first in Saudi Arabia and 35th worldwide in the 24-hour programming contest.</p>
        </div>
      </section>
      <footer className="reach" id="contact">
        <NearView className="footer-land">
          <div />
        </NearView>
        <div className="bounds">
          <h2>Email is the best way to reach me.</h2>
          <a className="address" href={`mailto:${site.email}`}>
            {site.email} <Arrow />
          </a>
          <nav aria-label="Profiles and CV">
            <a href={site.github}>GitHub</a>
            <a href={site.linkedin}>LinkedIn</a>
            <a href={site.cv}>CV (PDF)</a>
          </nav>
          <p className="sky-credit">
            {observatory
              ? "Lunar phases from NASA imagery. The observatory is an illustration."
              : "The moon shows tonight’s phase using NASA imagery. I drew the desert with code."}
          </p>
        </div>
      </footer>
    </div>
  );
}
