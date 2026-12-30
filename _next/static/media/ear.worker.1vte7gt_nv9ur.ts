/* Listens, away from the page so the stars stay smooth. Tilawa turns the voice into sounds,
   match.ts finds the ayah. Nothing leaves the device. */
import { createV6StreamListener, MODEL_REGISTRY, ortBackend } from "@tilawa/core";
import * as ort from "onnxruntime-web/wasm";
import { matcher, pausedResult, sure } from "./match";

export type Ayah = { index: number; ref: string; surah: string; words: string[]; first: number; last: number; english: string };
export type Heard =
  | { type: "loading"; done: number; total: number }
  | { type: "ready" }
  | { type: "level"; level: number }
  | { type: "hearing"; left: number[]; ayah?: Ayah; found: boolean }
  | { type: "over"; how: ReturnType<typeof pausedResult>; candidate?: number }
  | { type: "failed"; why: string };

const say = (message: Heard) => postMessage(message);
const { manifest } = MODEL_REGISTRY.tiers[0];

// a slow test link can take the model from Tilawa's own server instead
const MODEL = process.env.NEXT_PUBLIC_MODEL ?? "/ear/tilawa-v6-lite-2.onnx.gz";

async function get(url: string | URL) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${response.status} for ${url}`);
  return response;
}

async function model() {
  const response = await get(MODEL);
  const total = Number(response.headers.get("content-length")) || 20_992_208;
  let done = 0;
  const counted = response.body!.pipeThrough(
    new TransformStream<Uint8Array<ArrayBuffer>, Uint8Array<ArrayBuffer>>({
      transform(chunk, out) {
        done += chunk.length;
        say({ type: "loading", done, total });
        out.enqueue(chunk);
      },
    }),
  );
  return new Response(MODEL.endsWith(".gz") ? counted.pipeThrough(new DecompressionStream("gzip")) : counted).arrayBuffer();
}

async function engine() {
  const wasm = get(new URL("onnxruntime-web/ort-wasm-simd-threaded.wasm", import.meta.url)).then((r) => r.arrayBuffer());
  const [bytes, binary] = await Promise.all([model(), wasm]);
  ort.env.wasm.numThreads = 1;
  ort.env.wasm.wasmBinary = binary;
  return ortBackend(ort as unknown as Parameters<typeof ortBackend>[0], new Uint8Array(bytes), "wasm");
}

async function quran() {
  const [names, ...lines] = (await (await get("/ear/quran-1.txt")).text()).split("\n").map((line) => line.split("\t"));
  return { names, lines };
}

const ready = Promise.all([engine(), quran()]);
ready.then(() => say({ type: "ready" })).catch((e) => say({ type: "failed", why: String(e) }));

/** What the page sends: the sample rate to start with, then the sound, then "stop". */
export type Said = number | Float32Array | "stop";

let hear: ((samples: Float32Array) => Promise<void>) | undefined;
let queue = Promise.resolve();

onmessage = async ({ data }: MessageEvent<Said>) => {
  if (data === "stop") hear = undefined;
  else if (typeof data === "number") hear = start(await ready, data);
  // ponytail: a device slower than real time falls behind and catches up in the pauses
  else queue = queue.then(() => hear?.(data)).catch((e) => say({ type: "failed", why: String(e) }));
};

function start([backend, { names, lines }]: Awaited<typeof ready>, rate: number) {
  const listener = createV6StreamListener(manifest, backend);
  const match = matcher(lines.map((line) => line[2].split(" ")));
  let time = 0, last = 0; // seconds heard, and when the last sound was
  let found: number | undefined;
  let whole = false; // the last word heard ends its ayah

  const over = (how: ReturnType<typeof pausedResult>, candidate?: number) => {
    hear = undefined;
    say({ type: "over", how, candidate });
  };
  const describe = (from: number, to: number): Ayah => {
    const { ayah, first, last } = match.words(from, to);
    const [ref, arabic, , english] = lines[ayah];
    return { index: ayah, ref, surah: names[Number(ref.split(":")[0]) - 1], words: arabic.split(" "), first, last, english };
  };

  return async function listen(samples: Float32Array) {
    say({ type: "level", level: Math.sqrt(samples.reduce((sum, s) => sum + s * s, 0) / samples.length) });
    time += samples.length / rate;
    const chunks = await listener.pushAudio(samples, rate);
    if (hear !== listen || !chunks.length) return;
    const sounds = chunks.flatMap((chunk) => chunk.evidence.phonemes);
    for (const { p } of sounds) match.hear(p);
    if (sounds.length) last = time;

    const look = match.look();
    const quiet = time - last;
    const certain = sure(look, quiet > 2);
    if (found !== undefined && certain && look.left[0] === found + 1) return over("found"); // on to the next ayah
    if (certain) found = look.left[0]; // it can still change its mind
    if (sounds.length || certain) {
      const ayah = look.best >= 12 && look.left.length <= 400 ? describe(look.from, look.to) : undefined;
      // keep showing the one that was found while a stray sound is passing
      if (found === undefined || ayah?.index === found) say({ type: "hearing", left: look.left, ayah, found: found !== undefined });
      whole = !!ayah && ayah.last === ayah.words.length - 1;
    }
    if (found !== undefined && quiet > (whole ? 1 : 2.5)) return over("found");
    if (quiet > (whole ? 2 : 4)) {
      const result = pausedResult(look);
      if (result !== "lost") return over(result, look.left[0]);
    }
    if (quiet > 10 || time > 90) return over("lost");
  };
}
