// node --test src/lib/match.test.ts
import assert from "node:assert";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { matcher, pausedResult, sure } from "./match.ts";

const lines = readFileSync("public/ear/quran-1.txt", "utf8").split("\n").slice(1).map((l) => l.split("\t"));
const ayaat = lines.map((l) => l[2].split(" "));
const at = (ref: string) => lines.findIndex((l) => l[0] === ref);
const hear = (sounds: string) => {
  const ear = matcher(ayaat);
  for (const s of sounds.replaceAll(" ", "")) ear.hear(s);
  return { ear, look: ear.look() };
};

test("words narrow it down to one ayah", () => {
  const words = ayaat[at("20:25")];
  const counts = [1, 2, 3, 5].map((n) => hear(words.slice(0, n).join("")).look.left.length);
  assert.ok(counts[0] > 300 && counts[1] < 60 && counts[2] === 1 && counts[3] === 1, String(counts));
  const { ear, look } = hear(words.join(""));
  assert.deepEqual(look.left, [at("20:25")]);
  assert.ok(sure(look, false));
  assert.deepEqual(ear.words(look.from, look.to), { ayah: at("20:25"), first: 0, last: 4 });
});

test("a repeated ayah stays repeated", () => {
  assert.equal(hear(ayaat[at("55:13")].join("")).look.left.length, 31);
});

test("a few wrong sounds are fine, and so is the isti'adha", () => {
  const sounds = [...ayaat[at("94:5")].join("")];
  sounds.splice(3, 1);
  sounds[8] = "ū";
  const { look } = hear("ءaعūذuبiلāهiمiنaشaيطāنiرaجīم" + sounds.join(""));
  assert.deepEqual(look.left, [at("94:5")]);
  assert.ok(sure(look, false));
});

test("the basmala alone is two ayaat, and any ayah can follow it", () => {
  const basmala = ayaat[0].join("");
  assert.deepEqual(hear(basmala).look.left, [0, at("27:30")]);
  assert.deepEqual(hear(basmala + ayaat[at("108:1")].join("")).look.left, [at("108:1")]);
});

test("Maryam 19:1 resolves on a clear reading and never reports several for a lone candidate", () => {
  const index = at("19:1");
  const { look } = hear(ayaat[index].join(""));
  assert.deepEqual(look.left, [index]);
  assert.equal(pausedResult(look), "found");
  // Simulate a noisy reading whose leading score is too low for the span.
  const uncertain = { ...look, best: 14, second: 10 };
  assert.equal(sure(uncertain, true), false);
  assert.equal(pausedResult(uncertain), "possible");
  assert.equal(pausedResult({ ...uncertain, best: 11 }), "lost");
  assert.equal(pausedResult(hear(ayaat[at("55:13")].join("")).look), "several");
});
