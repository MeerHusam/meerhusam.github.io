/* Makes public/ear, what the recite page downloads. Run once:
     node scripts/ear.mjs <model.onnx> <en.hilali.json> <chapters.json>
   model:    https://tilawa.dev/v6/models/tilawa-v6-lite-int8/2/model.onnx (MIT)
   hilali:   https://api.alquran.cloud/v1/quran/en.hilali
   chapters: https://api.quran.com/api/v4/chapters
   The Arabic is Tanzil's Uthmani text, unchanged, from @tilawa/core. */
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import quran from "@tilawa/core/assets/ref-v6-45.json" with { type: "json" };
import { MODEL_REGISTRY } from "@tilawa/core";
import { plain } from "../src/lib/match.ts";

const [model, hilali, chapters] = process.argv.slice(2).map((path) => readFileSync(path));
if (createHash("sha256").update(model).digest("hex") !== MODEL_REGISTRY.tiers[0].sha256) throw new Error("not the model this version expects");
writeFileSync("public/ear/tilawa-v6-lite-2.onnx.gz", gzipSync(model, { level: 9 }));

const english = JSON.parse(hilali).data.surahs.map((s) => s.ayahs.map((a) => a.text.replace(/\s+/g, " ").trim()));
const lines = quran.packedAyahs.map(([surah, ayah, ids]) => {
  const words = ids.map((id) => quran.dict[id]);
  return [`${surah}:${ayah}`, words.map((w) => w[0]).join(" "), words.map((w) => plain(w[1])).join(" "), english[surah - 1][ayah - 1]].join("\t");
});
if (lines.length !== 6236 || lines.some((l) => l.split("\t").length !== 4)) throw new Error("an ayah is missing");
writeFileSync("public/ear/quran-1.txt", [JSON.parse(chapters).chapters.map((c) => c.name_simple).join("\t"), ...lines].join("\n"));
