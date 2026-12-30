import type { Metadata } from "next";
import Image from "next/image";
import readerDesktop from "@/assets/reader-desktop.webp";
import readerAyah from "@/assets/reader-ayah.webp";
import { AyahStrip } from "@/components/figures";
import { CaseStudy, Row, TextLink } from "@/components/ui";
import passage from "@/lib/passage.json";

export const metadata: Metadata = {
  title: "Finding the Qur’an inside a khutbah",
  description:
    "A khateeb will recite part of an ayah mid-sentence. How I built an index to find it, and where it can still fail.",
};

const recited = passage.ayah.ar.slice(passage.ayah.recitedFrom);
const runs = recited.slice(0, -3).map((_, i) => recited.slice(i, i + 4).join(" "));

export default function Khutbah() {
  return (
    <CaseStudy
      title="Finding the Qur’an inside a khutbah"
      result={
        <>
          Sometimes a khateeb quotes just part of an ayah. My first attempt missed it, so the AI translated it as his own words.
          Now I check for a match in as few as four words.
        </>
      }
      picture={
        <>
          <Image
            src={readerDesktop}
            alt="The Khutbah.dev reader. The khateeb’s Arabic is on one side and the English on the other. The end of ayah 9:72 is lit in gold, with a link to its source under the translation"
            sizes="(min-width: 78rem) 73rem, 94vw"
            className="hidden rounded-2xl ring-1 ring-reader-gold/15 md:block"
          />
          <Image
            src={readerAyah}
            alt="The Khutbah.dev reader on a phone. The end of ayah 9:72 is in gold, with a link to its source under the translation"
            sizes="90vw"
            fetchPriority="high"
            className="rounded-2xl ring-1 ring-reader-gold/15 md:hidden"
          />
        </>
      }
      next={{ href: "/work/live-translation", title: "Translating a khutbah live" }}
    >
      <Row
        note={
          <>
            <b>Shared by my masjid</b> 14 Fridays in a row, from 25 September to 25 December 2026. I’ve built it on my own
            since May. <TextLink href="https://khutbah.dev">Open Khutbah.dev</TextLink>
          </>
        }
      >
        <h2>Who it’s for</h2>
        <p>
          On Fridays in Riyadh the khutbah is in Arabic, and many of the people sitting there don’t speak it. I had trouble
          following it too. Khutbah.dev gives it in English, Urdu and Bengali, with the khateeb’s Arabic beside it and
          the sources of the ayaat and hadith he quotes. An ayah is a passage of the Qur’an, and a hadith is a saying of the
          Prophet ﷺ.
        </p>
      </Row>

      <Row
        note={
          <>
            <b>How it was scored:</b> shared words divided by all the words in both, which is called Jaccard similarity. 8
            out of 24 is the best this ayah could get.
          </>
        }
      >
        <h2>Part of an ayah scored too low</h2>
        <p>
          A khutbah reaches my code as one long run of words. An ayah should get its published translation and its source.
          Everything else is translated by AI. So the code has to know which words are Qur’an.
        </p>
        <p>
          My first version compared every stretch of the khutbah with every whole ayah. A match needed a score of 0.65. When a
          khateeb recites the last 8 words of an ayah that has 24, the score can’t get past 0.33.
        </p>
        <p>
          Those words fell into the ordinary text. The AI translated them as the khateeb’s own, and nothing on the page said
          they were Qur’an. A reader who doesn’t know Arabic had no way to notice.
        </p>
      </Row>

      <Row
        note={
          <>
            <b>5.6 milliseconds</b> for a whole khutbah with 20 Qur’an passages in it. The first method took 1,103. Building
            the index takes 93, once.
          </>
        }
      >
        <h2>Four words are enough to start</h2>
        <p>
          Now there’s an index of every run of four words in all 6,236 ayaat. When four words in a row from the khutbah are in
          it, that place gets a closer look.
        </p>
      </Row>
      <figure className="mt-10 border-y border-line py-8 md:py-12">
        <AyahStrip className="text-[1.75rem] md:text-4xl md:leading-[2.1]" />
        <ol dir="rtl" className="mt-8 flex flex-wrap gap-x-8 gap-y-1" aria-label="The five runs of four words">
          {runs.map((run) => (
            <li key={run} lang="ar" className="font-quran text-xl leading-loose text-accent">{run}</li>
          ))}
        </ol>
        <figcaption className="mt-6 max-w-2xl text-base text-soft">
          Ayah 9:72. The coloured words are the part recited in Makkah on 6 November 2026. They hold five runs of four, shown
          underneath, and any one of them is enough.
        </figcaption>
      </figure>
      <Row
        className="mt-10"
        note={
          <>
            <b>Smith-Waterman,</b> with +2 for a word that matches, −2 for one that doesn’t and −1 for one that’s missing.
          </>
        }
      >
        <p>
          The closer look uses the method biologists use to find where two strands of DNA match. A filler word or a misheard one
          costs a few points and the match survives it. Then the code keeps walking into the next ayaat, because a khateeb
          often carries on.
        </p>
        <p>The passage is cut out before anything is translated, so the AI doesn’t get to reword it.</p>
      </Row>

      <Row
        note={
          <>
            <b>On that Makkah khutbah’s page</b> there are 11 references: 6 named by the AI with the code agreeing, 3 from the
            older scan and 2 from the four-word index. <TextLink href="https://khutbah.dev/makkah/1261106">See the page</TextLink>
          </>
        }
      >
        <h2>Three finders that check each other</h2>
        <p>
          The AI is good at ayaat the khateeb introduces, with words like “Allah the Exalted said”. It isn’t steady, though. It
          found ayah 26:63 on one run and missed it on the next.
        </p>
        <p>
          So I kept all three: the AI, the older scan for whole ayaat, and the four-word index for what both of them miss. Each
          reference records which one found it and how sure it is.
        </p>
      </Row>

      <Row
        note={
          <>
            <b>Gemini heard 1,643 words</b> where Whisper heard 1,442, in the same Makkah khutbah. By the end of a 20-minute one, Gemini’s times were off
            by 5 minutes 52 seconds.
          </>
        }
      >
        <h2>Lighting each word on time</h2>
        <p>
          The page lights each word as the khateeb says it. Gemini hears more of the words. Whisper knows when each one was
          said.
        </p>
        <p>
          I first spread Gemini’s words evenly over Whisper’s times. They drifted, because Gemini’s extra words sit exactly
          where Whisper missed some. What worked was another DNA method, which lines the two texts up from start to end. 84% of
          the words match exactly and take Whisper’s time. The rest are placed between their neighbours.
        </p>
      </Row>
      <Row
        className="mt-6"
        note={
          <>
            <b>20 milliseconds</b> is the median, against 160 on one earlier khutbah and 270 on another.
          </>
        }
      >
        <p>
          Later I added a model that runs on my own Mac and listens to the recording again, already knowing the words. Now a
          word lights up about 20 milliseconds from when it’s heard.
        </p>
      </Row>

      <Row
        note={
          <>
            <b>Ten khutbahs, October 2026.</b> The score averages the share of paragraphs with no meaning error and the share
            of correct sources. An AI did the comparing.
          </>
        }
      >
        <h2>From 90% to 97%</h2>
        <p>
          Makkah and Madinah publish official translations of their khutbahs. I compared ten of mine with theirs, paragraph by
          paragraph. An AI judge scored the first versions at 90% on average. After my fixes it gave them 97%.
        </p>
        <p>
          Every mistake I find becomes an automatic check that runs before a page goes up, and a khutbah that fails one is held
          back. There have been more than 120 numbered fixes so far.
        </p>
      </Row>

      <Row>
        <h2>What’s still weak</h2>
        <p>
          The translations are made by AI and no scholar has reviewed them. An AI also graded the ten khutbahs, and a person
          who knows both languages would be a better judge. And a quote shorter than four words can still get past the index
          when it stands alone.
        </p>
        <h2>What I’d do next</h2>
        <p>
          Some ayaat are still named by the AI alone. When those words appear in only one ayah, the code could confirm it by
          itself. I’ve written that down and haven’t built it yet.
        </p>
      </Row>
    </CaseStudy>
  );
}
