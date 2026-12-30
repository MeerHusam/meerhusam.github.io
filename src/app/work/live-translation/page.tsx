import type { Metadata } from "next";
import { LagBars } from "@/components/figures";
import { CaseStudy, Row } from "@/components/ui";

export const metadata: Metadata = {
  title: "Translating a khutbah live",
  description:
    "English text about four seconds behind the khateeb, and a voice at about ten. How it works, what I deleted and what's still weak.",
};

const holds = [
  { hold: "None", behind: "1.0 s", changed: 6 },
  { hold: "250 ms", behind: "1.2 s", changed: 3, mine: true },
  { hold: "500 ms", behind: "2.9 s", changed: 1 },
];

export default function LiveTranslation() {
  return (
    <CaseStudy
      title="Translating a khutbah live"
      result={
        <>
          The khateeb gives the khutbah in Arabic. About four seconds later the English is on the screen, and at about ten a
          voice reads it out. It’s still in testing, and I deleted two versions to get here.
        </>
      }
      picture={
        <figure className="rounded-2xl bg-bg p-6 ring-1 ring-line md:p-10">
          <LagBars
            lags={[
              { label: "His Arabic, settled on the screen", seconds: 1.2 },
              { label: "The English text", seconds: 4 },
              { label: "The English voice", seconds: 10, mine: true },
            ]}
          />
          <figcaption className="mt-6 text-base text-soft">
            Seconds behind the khateeb, measured by playing recorded khutbahs at real speed.
          </figcaption>
        </figure>
      }
      next={{ href: "/work/erada", title: "Moving Erada Health from Bahrain to Frankfurt" }}
    >
      <Row
        note={
          <>
            <b>54% of the ayaat</b> were found on Whisper’s text, compared with what the same check finds on the better
            transcript.
          </>
        }
      >
        <h2>The two I deleted</h2>
        <p>
          Khutbah.dev started as pages you read afterwards. I also wanted people to follow along in the masjid, so in July I
          cut the sound into 12-second pieces and sent each one to Whisper. Whisper is made for recordings, and it guessed badly at the
          edges of every piece.
        </p>
        <p>
          Then I tried a streaming service. In September I looked at both again and they just didn’t work. On 2 October I
          deleted them, 2,012 lines, and started over by playing recorded khutbahs at real speed and measuring.
        </p>
      </Row>

      <Row
        note={
          <>
            <b>1.18, 1.12 and 1.23 seconds</b> behind on three full khutbahs. All 34 ayaat in them were found.
          </>
        }
      >
        <h2>The final text came too late</h2>
        <p>
          A speech recogniser sends a guess, keeps changing it, and marks it final when it’s sure. Waiting for that kept the
          page 5.7 seconds behind him.
        </p>
        <p>
          The guesses were good long before then. One second after he said a word, the guess was already right 97% of the time.
          So I wrote my own rule. A word is settled once the next word has started and it has stayed the same for 250
          milliseconds.
        </p>
      </Row>
      <figure className="mt-10 max-w-[42rem]">
        <LagBars />
        <figcaption className="mt-5 text-base text-soft">Seconds behind the khateeb when a word settles.</figcaption>
      </figure>
      <div className="mt-12 max-w-[42rem]">
        <table className="w-full text-left tabular-nums">
          <caption className="mb-4 text-left text-base text-soft">
            How long to hold a word, tried on about 590 words of a Makkah khutbah.
          </caption>
          <thead className="text-base text-soft">
            <tr className="border-b border-line">
              <th scope="col" className="py-3 pr-4 font-normal">Hold</th>
              <th scope="col" className="py-3 pr-4 font-normal">Behind him</th>
              <th scope="col" className="py-3 font-normal">Places the final text differed</th>
            </tr>
          </thead>
          <tbody>
            {holds.map(({ hold, behind, changed, mine }) => (
              <tr key={hold} className={`border-b border-line ${mine ? "font-medium text-accent" : ""}`}>
                <th scope="row" className="whitespace-nowrap py-3 pr-4 font-[inherit]">{hold}</th>
                <td className="whitespace-nowrap py-3 pr-4">{behind}</td>
                <td className="py-3">{changed}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Row
        note={
          <>
            <b>Gaps of over a second inside a sentence</b> went from 40 to 18 in English and from 24 to 10 in Urdu, over five
            saved sessions.
          </>
        }
      >
        <h2>Keeping his pauses</h2>
        <p>
          Reading a translation aloud takes about as long as the khutbah itself. If the voice plays each clip the moment it’s
          ready, it falls behind, rushes, catches up and then runs out of things to say.
        </p>
        <p>
          Video calls have the same trouble with sound that arrives late, and they keep a small buffer. I copied that. The voice
          stays a few seconds behind its text, so it has something in hand when an ayah comes and can pause where he paused.
          Its speed changes a little at a time.
        </p>
        <p>
          It never skips. I tried leaving out the meaning of an ayah to catch up. Two of the three times, his sentence was left
          hanging: “for He, Glorified is He,” and then the next topic.
        </p>
      </Row>

      <Row
        note={
          <>
            <b>97.0% of 495 paragraphs in English,</b> 96.0% in Urdu and 96.2% in Bengali, December 2026. A blind test, with
            an AI as the judge.
          </>
        }
      >
        <h2>97% right, and where the rest goes wrong</h2>
        <p>
          I played ten recorded khutbahs from Makkah and Madinah at real speed. I hadn’t used any of them to build it. An AI judge marked 97%
          of the English paragraphs correct, and 96% in Urdu and Bengali.
        </p>
        <p>
          A better translation model looked like the next step. Then I sorted the 54 wrong paragraphs, from all three languages, by cause, and the model had
          caused 7. The other 47 went wrong before the text reached it. A line was cut in the middle of his sentence, or an
          ayah card took part of it, or a word was misheard. I’m working on those now.
        </p>
      </Row>
      <Row
        note={
          <>
            <b>27 of 159 blocks</b> had a wrong or missing meaning on two Fridays recorded by phone. 22 of the 27 started with a
            misheard word.
          </>
        }
      >
        <h2>What’s still weak</h2>
        <p>
          The sound in the masjid. From a recording, 98 to 99% of the words are heard right. Live from a phone it was 92, 90 and
          79% on three Fridays. When words are misheard the English goes wrong with them, and no change to the translation fixes
          that.
        </p>
        <p>
          The voice is also ten seconds behind. A sentence has to end before it can be translated, and then it has to be read
          aloud.
        </p>
      </Row>
      <Row>
        <h2>What I’d do next</h2>
        <p>
          Get better sound from the masjid first. Then measure more Fridays and have someone who speaks Arabic check the
          results.
        </p>
      </Row>
    </CaseStudy>
  );
}
