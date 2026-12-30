"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Ayah, Heard, Said } from "@/lib/ear.worker";
import { AYAAT, NEVER, type Sky } from "./dome";
import { night, usePlayableSky } from "./playable";

/* Hands the sound over in pieces of 2,048 samples. */
const TAP = `registerProcessor("tap", class extends AudioWorkletProcessor {
  piece = new Float32Array(2048); n = 0;
  process([[sound]]) {
    if (!sound) return true;
    this.piece.set(sound, this.n);
    if ((this.n += sound.length) >= 2048) { this.port.postMessage(this.piece.slice()); this.n = 0; }
    return true;
  }
})`;

const CLIP = { src: "/audio/ayah-9-72.m4a", from: 6.9, by: "Sheikh Maher al-Muaiqly, Masjid al-Haram, 6 November 2026" };

type Phase = "start" | "loading" | "hearing" | "found" | "possible" | "several" | "lost";

/** A star for every ayah. They go out as you recite, until yours is left. */
export default function Recite() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const sky = useRef<Sky>(night());
  const began = useRef(0);
  const loud = useRef(0); // the voice right now, 0 to 1
  const worker = useRef<Worker>(null);
  const ready = useRef<Promise<void>>(null);
  const hush = useRef(() => {}); // lets go of the microphone
  const [phase, setPhase] = useState<Phase>("start");
  const [percent, setPercent] = useState<number>();
  const [left, setLeft] = useState(AYAAT);
  const [ayah, setAyah] = useState<Ayah>();
  const [found, setFound] = useState(false);
  const [clip, setClip] = useState(false);
  const [problem, setProblem] = useState("");

  const handlers = usePlayableSky(canvas, sky, began, loud);

  useEffect(() => {
    return () => {
      hush.current();
      worker.current?.terminate();
      worker.current = null;
    };
  }, []);

  function putOut(alive: number[], one: number) {
    const { out } = sky.current;
    const now = (performance.now() - began.current) / 1000;
    const stays = new Set(alive);
    for (let i = 0; i < AYAAT; i++) {
      const lit = out[i] < 0 || out[i] === NEVER;
      if (lit !== stays.has(i)) out[i] = lit ? now : -now;
    }
    if (alive.length > 40) sky.current.warm = NEVER;
    else if (sky.current.warm === NEVER) sky.current.warm = now;
    if (one !== sky.current.one) Object.assign(sky.current, { one, rise: one < 0 ? NEVER : now });
  }

  function listen(message: Heard) {
    if (message.type === "loading") setPercent(message.done === message.total ? -1 : Math.floor((message.done / message.total) * 100));
    if (message.type === "level") {
      loud.current = Math.min(1, message.level * 8);
      button.current?.style.setProperty("--level", loud.current.toFixed(2));
    }
    if (message.type === "hearing") {
      setLeft(message.left.length);
      setAyah(message.ayah);
      setFound(message.found);
      putOut(message.left, message.found && message.ayah ? message.ayah.index : -1);
    }
    if (message.type === "over") {
      hush.current();
      if (message.how === "possible" && message.candidate !== undefined) {
        putOut([message.candidate], message.candidate);
      }
      setPhase(message.how);
    }
    if (message.type === "failed") {
      worker.current?.terminate();
      worker.current = null; // the next try starts afresh
      fail("Something went wrong while getting ready. Check your connection and try again.");
    }
  }

  /** Every star back in its place. */
  function reset() {
    hush.current();
    sky.current = night();
    began.current = performance.now();
    setLeft(AYAAT);
    setAyah(undefined);
    setFound(false);
    setProblem("");
    setPhase("start");
  }

  function fail(why: string) {
    reset();
    setProblem(why);
  }

  function wake() {
    if (worker.current) return;
    const ear = new Worker(new URL("../lib/ear.worker.ts", import.meta.url), { type: "module" });
    worker.current = ear;
    ready.current = new Promise((resolve) => {
      ear.onmessage = ({ data }: MessageEvent<Heard>) => (data.type === "ready" ? resolve() : listen(data));
      ear.onerror = () => listen({ type: "failed", why: "worker" });
    });
  }

  async function begin(own: boolean) {
    reset();
    window.scrollTo({ top: 0, behavior: "instant" });
    setPercent(undefined);
    let stopped = false;
    let stream: MediaStream | undefined;
    const context = new AudioContext(); // has to be made during the tap
    hush.current = () => {
      stopped = true;
      loud.current = 0;
      hush.current = () => {};
      worker.current?.postMessage("stop" satisfies Said);
      stream?.getTracks().forEach((track) => track.stop());
      context.close();
    };
    setClip(!own);
    setPhase("loading");

    try {
      if (own) {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: { channelCount: 1, echoCancellation: false, noiseSuppression: false, autoGainControl: false },
        });
        if (stopped) return stream.getTracks().forEach((track) => track.stop());
      }
    } catch (error) {
      return fail(
        error instanceof DOMException && error.name === "NotAllowedError"
          ? "Your browser didn’t allow the microphone. Allow it for this page and try again, or let me play one."
          : "I can’t reach a microphone here. You can still let me play one.",
      );
    }

    try {
      wake();
      const url = URL.createObjectURL(new Blob([TAP], { type: "text/javascript" }));
      const [sound] = await Promise.all([
        own ? null : fetch(CLIP.src).then((r) => r.arrayBuffer()).then((b) => context.decodeAudioData(b)),
        context.audioWorklet.addModule(url),
        ready.current,
      ]);
      URL.revokeObjectURL(url);
      if (stopped) return;
      const tap = new AudioWorkletNode(context, "tap", { channelCount: 1, channelCountMode: "explicit" });
      tap.port.onmessage = ({ data }: MessageEvent<Float32Array>) => worker.current?.postMessage(data satisfies Said, [data.buffer]);
      worker.current?.postMessage(context.sampleRate satisfies Said);
      tap.connect(context.destination); // silent, but without it some browsers don't run it
      if (sound) {
        const player = new AudioBufferSourceNode(context, { buffer: sound });
        player.connect(tap);
        player.connect(context.destination);
        player.start(0, CLIP.from);
      } else context.createMediaStreamSource(stream!).connect(tap);
      await context.resume();
      setPhase("hearing");
    } catch {
      if (!stopped) fail("This browser can’t run the listener. A newer Safari, Chrome or Firefox can.");
    }
  }

  const listening = phase === "loading" || phase === "hearing";
  const reveal = found || phase === "possible";
  const count = left.toLocaleString("en");
  const long = ayah?.words.length ?? 0;
  const size =
    long < 9 ? "text-[clamp(2.25rem,6vw,5rem)]"
    : long < 26 ? "text-[clamp(1.75rem,3.6vw,3rem)]"
    : long < 60 ? "text-[clamp(1.4rem,2.4vw,2rem)]"
    : "text-[clamp(1.25rem,1.8vw,1.5rem)]";
  const title = "text-[2.75rem] md:text-[clamp(3.5rem,5.6vw,5.5rem)]";
  const under = "mx-auto mt-4 max-w-[27rem] text-balance text-xl leading-snug md:max-w-[36rem] md:text-2xl md:leading-snug";

  return (
    <section className="recite" data-phase={phase} {...handlers}>
      <canvas ref={canvas} className={`absolute inset-x-0 top-0 h-svh w-full dimmed ${reveal ? "[--from:30%]" : ""}`} aria-hidden />
      {reveal && <span className="match-star" aria-hidden />}
      <div className="wrap relative flex flex-1 flex-col items-center pb-6 text-center">
        <h1 className={phase === "start" ? `pt-4 md:pt-6 ${title}` : "sr-only"}>Recite any ayah</h1>
        {phase === "start" && (
          <p className={under}>There’s a star for each of the 6,236 ayaat. They go out as you recite, until yours is left.</p>
        )}
        {phase === "loading" && (
          <p className={`pt-6 ${under}`}>
            {percent === undefined ? "Getting ready" : percent < 0 ? "Almost ready" : `Getting ready, ${percent}%`}
          </p>
        )}
        {(phase === "several" || (phase === "hearing" && !found)) && (
          <p className="pt-2 text-xl md:text-2xl">
            <span className="block text-[5.5rem] font-medium leading-none tracking-tight tabular-nums md:text-[9rem]">{count}</span>
            {phase === "hearing" ? (left === 1 ? "ayah left" : "ayaat left") : "ayaat have these words"}
          </p>
        )}
        {phase === "lost" && (
          <>
            <h2 className={`max-w-[14ch] pt-4 md:pt-6 ${title}`}>I didn’t catch an ayah</h2>
            <p className={under}>Try somewhere quiet, closer to the microphone. It knows one way of reciting, Hafs.</p>
          </>
        )}

        <div aria-live="polite" className="contents">
          {ayah && reveal && (
            <div className="matched max-w-[62rem] select-text">
              {phase === "possible" && <p className="possible-label">Possible match</p>}
              <p lang="ar" dir="rtl" className={`font-quran-full leading-[2] ${size}`}>
                {ayah.words.map((word, i) => (
                  <span key={i} className={i >= ayah.first && i <= ayah.last ? "recited" : "waiting"}>{word} </span>
                ))}
              </p>
              <p className="mx-auto mt-5 max-w-[46ch] text-pretty text-lg leading-relaxed md:text-xl md:leading-relaxed">{ayah.english}</p>
              <p className="mt-5 text-xl font-medium">
                <a href={`https://quran.com/${ayah.ref.replace(":", "/")}`} className="link gold">{ayah.surah} {ayah.ref}</a>
              </p>
              {clip && <p className="mt-2 text-base text-white/75">Recited by {CLIP.by}</p>}
            </div>
          )}
        </div>

        <div className="mt-auto flex w-full flex-col items-center pt-10">
          {ayah && !reveal && phase !== "lost" && (
            <p lang="ar" dir="rtl" className="gold mb-6 font-quran-full text-[clamp(2.25rem,6vw,5rem)] leading-[2]">
              {ayah.words.slice(ayah.first, ayah.last + 1).map((word, i) => (
                <span key={i} className="fresh">{word}&nbsp;</span>
              ))}
            </p>
          )}
          {phase === "several" && ayah && (
            <p className="mb-8 max-w-[24rem] text-balance text-lg leading-snug">
              The first is {ayah.surah} {ayah.ref}. Try again and keep going, and I can tell which one.
            </p>
          )}
          {problem && <p role="alert" className="mb-6 max-w-[27rem] text-balance text-lg leading-snug">{problem}</p>}

          <button
            ref={button}
            type="button"
            onClick={() => {
              if (!listening) return begin(true);
              if (!found) return reset();
              hush.current();
              setPhase("found");
            }}
            aria-label={listening ? "Stop" : "Start reciting"}
            className={`mic ${phase === "hearing" ? "live" : ""}`}
          >
            <svg viewBox="0 0 24 24" className="size-9 fill-current" aria-hidden>
              <path d={listening ? "M7 7h10v10H7z" : "M12 15a3.5 3.5 0 0 0 3.5-3.5v-5a3.5 3.5 0 1 0-7 0v5A3.5 3.5 0 0 0 12 15Zm6.5-3.5a6.5 6.5 0 0 1-5.6 6.44V21h-1.8v-3.06A6.5 6.5 0 0 1 5.5 11.5h1.8a4.7 4.7 0 0 0 9.4 0h1.8Z"} />
            </svg>
          </button>
          <p className="mt-4 text-lg">
            {phase === "hearing" ? (clip ? "Playing one for you" : "Listening") : phase === "loading" ? "One moment" : phase === "start" ? "Tap and recite" : "Recite another"}
          </p>
          <button type="button" onClick={() => begin(false)} className={`link cursor-pointer py-2.5 text-lg ${listening ? "invisible" : ""}`}>
            Play one for me
          </button>
          <p className={`mt-3 max-w-[34rem] text-balance text-base text-white/85 ${listening ? "invisible" : ""}`}>
            Your voice stays on your device. The first time, the page downloads 26 MB to listen with.
          </p>
        </div>
      </div>
      <p className="wrap relative max-w-[44rem] pb-10 pt-10 text-center text-base text-white/75">
        <a href="https://tilawa.dev" className="link">Tilawa</a> turns your voice into sounds. My code matches them against the whole
        Qur’an, the way <Link href="/work/khutbah" className="link">Khutbah.dev</Link> finds ayaat in a khutbah. Text from{" "}
        <a href="https://tanzil.net" className="link">Tanzil</a>, translation by Hilali and Khan.
      </p>
    </section>
  );
}
